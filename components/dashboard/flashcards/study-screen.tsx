"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSWRConfig } from "swr";
import { IconArrowLeft, IconRotate } from "@tabler/icons-react";
import { invalidateResource } from "@/api/invalidate";
import { routes } from "@/api/routes";
import { flashcardsApi } from "@/api/resources";
import { Dashboard } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { useDeck, useStudyQueue } from "@/hooks/use-flashcards";
import { cn } from "@/lib/utils";
import type { Deck, ReviewGrade, StudyCard } from "@/schemas/dashboard/flashcard-schema";
import { ApiException } from "@/types/api";

// Cada nota tem sempre a mesma cor: o significado vira reflexo e ajuda a fixar o conteúdo.
const GRADES: { grade: ReviewGrade; label: string; key: string; color: string }[] = [
  { grade: "again", label: "Errei", key: "1", color: "var(--destructive)" },
  { grade: "hard", label: "Difícil", key: "2", color: "var(--caution)" },
  { grade: "good", label: "Bom", key: "3", color: "var(--primary)" },
  { grade: "easy", label: "Fácil", key: "4", color: "var(--affirmative)" },
];
const colorOf = (grade: ReviewGrade) => GRADES.find((item) => item.grade === grade)!.color;
// Texto escurecido em direção ao azul-marinho para manter contraste AA sobre o tom suave.
const GRADE_TEXT = "text-[color-mix(in_oklab,var(--g)_78%,#0B1530)]";
const LEAVE_MS = 200;
const day = (iso: string) => new Date(iso).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "short", timeZone: "America/Sao_Paulo" }).replace(".", "");

function BackLink() {
  return (
    <Button variant="secondary" nativeButton={false} render={<Link href="/dashboard/flashcards" />}>
      <IconArrowLeft /> Flashcards
    </Button>
  );
}

function Shell({ title, message, children }: { title: string; message?: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-0 w-full flex-col gap-4">
      <Dashboard.Header headerTitle={title} message={message} Actions={<BackLink />} />
      <div className="flex min-w-0 flex-col gap-5">{children}</div>
    </div>
  );
}

function Summary({ results, total, nextDue, onRetry }: { results: Record<string, ReviewGrade>; total: number; nextDue: string | null; onRetry: () => Promise<boolean> }) {
  const [busy, setBusy] = useState(false);
  const [empty, setEmpty] = useState(false);
  const counts = GRADES.map((item) => ({ ...item, count: Object.values(results).filter((value) => value === item.grade).length }));
  const missed = counts[0].count;

  const retry = async () => {
    setBusy(true);
    const started = await onRetry().catch(() => false);
    if (!started) { setBusy(false); setEmpty(true); }
  };

  return (
    <Dashboard.Card>
      <div role="status" className="flex flex-col items-start gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-bold tracking-tight">Revisão concluída</h2>
          <p className="text-sm text-muted-foreground">
            Você revisou {total} {total === 1 ? "cartão" : "cartões"}.
            {nextDue ? ` Os próximos voltam a partir de ${day(nextDue)}.` : ""}
          </p>
        </div>
        <ul className="grid w-full grid-cols-2 gap-2 sm:grid-cols-4">
          {counts.map((item) => (
            <li key={item.grade} style={{ "--g": item.color } as React.CSSProperties} className="flex flex-col gap-0.5 rounded-[22px] border border-[color-mix(in_oklab,var(--g)_40%,white)] bg-[color-mix(in_oklab,var(--g)_8%,white)] p-4">
              <span className={cn("text-2xl font-bold tabular-nums", GRADE_TEXT)}>{item.count}</span>
              <span className={cn("text-sm font-semibold", GRADE_TEXT)}>{item.label}</span>
            </li>
          ))}
        </ul>
        {empty && <p className="text-sm text-muted-foreground">Os cartões que você errou ainda não voltaram para a fila. Tente de novo mais tarde.</p>}
        <div className="flex flex-wrap gap-2">
          {missed > 0 && (
            <Button variant="outline" disabled={busy} onClick={retry}>
              <IconRotate /> Estudar de novo os que errei
            </Button>
          )}
          <Button nativeButton={false} render={<Link href="/dashboard/flashcards" />}>Voltar aos baralhos</Button>
        </div>
      </div>
    </Dashboard.Card>
  );
}

function Session({ initial, onRetry }: { initial: StudyCard[]; onRetry: () => Promise<boolean> }) {
  const { mutate } = useSWRConfig();
  const [queue, setQueue] = useState(initial);
  const [revealed, setRevealed] = useState(false);
  const [nextDue, setNextDue] = useState<string | null>(null);
  const [results, setResults] = useState<Record<string, ReviewGrade>>({});
  const [leaving, setLeaving] = useState<ReviewGrade | null>(null);
  const leavingRef = useRef(false);
  const groupRef = useRef<HTMLDivElement>(null);
  const total = initial.length;
  const card = queue[0];

  // A fila é local durante a sessão; os contadores das listas são atualizados ao sair.
  useEffect(() => () => void invalidateResource("flashcards", mutate), [mutate]);

  // Depois de virar o cartão, o foco vai para as notas (o botão "Mostrar resposta" some).
  useEffect(() => { if (revealed) groupRef.current?.focus({ preventScroll: true }); }, [revealed]);

  const grade = useCallback((value: ReviewGrade) => {
    if (!card || leavingRef.current) return;
    leavingRef.current = true;
    setLeaving(value);
    setResults((current) => ({ ...current, [card.id]: value }));
    const wait = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : LEAVE_MS;
    const done = new Promise<void>((resolve) => setTimeout(resolve, wait));
    // O avanço é otimista: a revisão sai agora, só a troca de cartão espera a animação.
    void done.then(() => {
      setQueue((items) => items.slice(1));
      setRevealed(false);
      setLeaving(null);
      leavingRef.current = false;
    });
    flashcardsApi.review(card.id, value).then(
      (result) => setNextDue((current) => (current && current < result.dueAt ? current : result.dueAt)),
      async (error) => {
        await done;
        setResults(({ [card.id]: _undone, ...rest }) => rest);
        setQueue((items) => [card, ...items]);
        toast.add({ type: "error", title: "Não foi possível salvar a revisão", description: error instanceof ApiException ? error.message : "Tente de novo." });
      },
    );
  }, [card]);

  const ref = useRef({ grade, revealed, card });
  useEffect(() => { ref.current = { grade, revealed, card }; });
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const { grade: give, revealed: shown, card: current } = ref.current;
      if (!current || event.metaKey || event.ctrlKey || event.altKey || event.repeat) return;
      if (document.querySelector("[role=dialog], [role=menu]")) return;
      if (!shown && (event.key === " " || event.key === "Enter")) {
        event.preventDefault();
        setRevealed(true);
      } else if (shown) {
        const match = GRADES.find((item) => item.key === event.key);
        if (match) give(match.grade);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!card) return <Summary results={results} total={total} nextDue={nextDue} onRetry={onRetry} />;

  const gradeColor = leaving ? colorOf(leaving) : undefined;
  const face = "[grid-area:1/1] flex min-h-64 flex-col justify-center gap-4 rounded-[22px] bg-foreground/[0.035] p-5 [backface-visibility:hidden] motion-reduce:[backface-visibility:visible] motion-reduce:transition-opacity motion-reduce:duration-150 sm:min-h-72 sm:p-8";

  return (
    <Dashboard.Card>
      <div className="flex items-center gap-3 text-xs font-medium text-muted-foreground tabular-nums">
        <div aria-hidden className="flex min-w-0 flex-1 gap-1">
          {initial.map((item) => {
            const given = results[item.id];
            return (
              <span
                key={item.id}
                style={given ? ({ "--g": colorOf(given) } as React.CSSProperties) : undefined}
                className={cn("h-2 min-w-0 flex-1 rounded-full transition-colors duration-200", given ? "bg-[var(--g)]" : item.id === card.id ? "bg-foreground/35" : "bg-foreground/[0.08]")}
              />
            );
          })}
        </div>
        <span className="shrink-0">{total - queue.length + 1} de {total}</span>
      </div>

      <div
        key={card.id}
        style={gradeColor ? ({ "--g": gradeColor } as React.CSSProperties) : undefined}
        onClick={revealed ? undefined : () => setRevealed(true)}
        className={cn(
          "rounded-[26px] border-2 border-transparent p-0.5 transition-[border-color,transform,opacity] duration-200 [perspective:1200px] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-right-4 motion-safe:duration-200",
          !revealed && "cursor-pointer",
          leaving && "border-[var(--g)] motion-safe:-translate-x-6 motion-safe:opacity-0",
        )}
      >
        <div className={cn("grid transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] [transform-style:preserve-3d] motion-reduce:transition-none motion-reduce:[transform-style:flat]", revealed && "[transform:rotateY(180deg)] motion-reduce:[transform:none]")}>
          <div className={cn(face, revealed && "motion-reduce:opacity-0")}>
            <p className="text-xl leading-snug font-bold tracking-tight text-balance break-words sm:text-2xl">{card.front}</p>
            <p aria-hidden className="text-xs text-muted-foreground">Toque no cartão para ver a resposta</p>
          </div>
          <div aria-hidden className={cn(face, "[transform:rotateY(180deg)] motion-reduce:[transform:none]", !revealed && "motion-reduce:opacity-0")}>
            <p className="line-clamp-2 text-sm text-muted-foreground break-words">{card.front}</p>
            <p className="border-t border-foreground/10 pt-4 text-lg leading-relaxed font-semibold break-words whitespace-pre-line sm:text-xl">{card.back}</p>
          </div>
        </div>
      </div>
      <div aria-live="polite" className="sr-only">{revealed && <>Resposta: {card.back}</>}</div>

      {revealed ? (
        <div ref={groupRef} tabIndex={-1} role="group" aria-label="Como foi a sua resposta" className="grid grid-cols-2 gap-2 outline-none sm:grid-cols-4">
          {GRADES.map((item) => (
            <button
              key={item.grade}
              type="button"
              disabled={!!leaving}
              style={{ "--g": item.color } as React.CSSProperties}
              aria-keyshortcuts={item.key}
              aria-label={`${item.label}${card.preview ? `, volta em ${card.preview[item.grade]}` : ""} (tecla ${item.key})`}
              onClick={() => grade(item.grade)}
              className={cn(
                "flex min-h-16 flex-col items-center justify-center gap-0.5 rounded-[22px] border px-3 py-2 transition-[background-color,transform] duration-150 outline-none",
                "border-[color-mix(in_oklab,var(--g)_45%,white)] bg-[color-mix(in_oklab,var(--g)_8%,white)] hover:bg-[color-mix(in_oklab,var(--g)_16%,white)] active:bg-[color-mix(in_oklab,var(--g)_24%,white)] motion-safe:active:scale-[0.97]",
                "focus-visible:ring-3 focus-visible:ring-[color-mix(in_oklab,var(--g)_45%,transparent)] disabled:pointer-events-none disabled:opacity-70",
                GRADE_TEXT,
              )}
            >
              <span className="flex items-center gap-1.5 text-sm font-bold">
                {item.label}<kbd aria-hidden className="text-xs font-medium opacity-70">{item.key}</kbd>
              </span>
              {card.preview && <span className="text-xs font-medium tabular-nums opacity-90">{card.preview[item.grade]}</span>}
            </button>
          ))}
        </div>
      ) : (
        <Button size="lg" className="h-12" aria-keyshortcuts="Space Enter" onClick={() => setRevealed(true)}>
          Mostrar resposta<kbd aria-hidden className="ml-1 text-xs font-medium opacity-60">Espaço</kbd>
        </Button>
      )}
    </Dashboard.Card>
  );
}

function CardList({ deck }: { deck: Deck }) {
  return (
    <>
      <Dashboard.Card>
        <p role="status" className="text-sm text-muted-foreground">Nada para revisar agora. Volte amanhã.</p>
      </Dashboard.Card>
      <Dashboard.Card aria-labelledby="cartoes">
        <Dashboard.Card.Header>
          <Dashboard.Card.Title id="cartoes">Cartões do baralho</Dashboard.Card.Title>
        </Dashboard.Card.Header>
        <ul className="flex flex-col gap-2">
          {deck.cards.map((card) => (
            <li key={card.id} className={cn("flex min-w-0 flex-col gap-1 rounded-[22px] bg-foreground/[0.035] p-4")}>
              <span className="text-sm font-semibold break-words">{card.front}</span>
              <span className="text-sm text-muted-foreground break-words whitespace-pre-line">{card.back}</span>
            </li>
          ))}
        </ul>
      </Dashboard.Card>
    </>
  );
}

export function StudyScreen({ id }: { id: string }) {
  const { mutate } = useSWRConfig();
  const { deck, error } = useDeck(id);
  const { study, error: studyError } = useStudyQueue(id);
  const [round, setRound] = useState(0);
  const failed = error ?? studyError;

  // Refaz a fila de estudo; só recomeça a sessão se houver cartões vencidos.
  const retry = useCallback(async () => {
    const fresh = await mutate<{ cards: StudyCard[] }>(routes.flashcards.study(id));
    if (!fresh?.cards.length) return false;
    setRound((value) => value + 1);
    return true;
  }, [id, mutate]);

  if (failed) {
    const missing = [403, 404].includes(failed.status);
    return (
      <Shell title={missing ? "Baralho não encontrado" : "Flashcards"}>
        <Dashboard.Card><p role="alert" className="text-sm text-muted-foreground">{missing ? "Ele pode ter sido apagado ou pertencer a outra conta." : failed.message}</p></Dashboard.Card>
      </Shell>
    );
  }
  if (!deck || !study) {
    return (
      <div aria-busy className="flex min-h-0 w-full flex-col gap-4">
        <Dashboard.Header headerTitle="Flashcards" Actions={<BackLink />} />
        <span role="status" className="sr-only">Carregando baralho</span>
        <Dashboard.Card><Skeleton className="h-72 rounded-[22px]" /></Dashboard.Card>
      </div>
    );
  }

  return (
    <Shell title={deck.title} message={deck.disciplineName}>
      {study.cards.length > 0 ? <Session key={round} initial={study.cards} onRetry={retry} /> : <CardList deck={deck} />}
    </Shell>
  );
}
