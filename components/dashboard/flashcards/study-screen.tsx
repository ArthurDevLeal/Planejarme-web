"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSWRConfig } from "swr";
import { IconArrowLeft } from "@tabler/icons-react";
import { invalidateResource } from "@/api/invalidate";
import { flashcardsApi } from "@/api/resources";
import { Dashboard } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { useDeck, useStudyQueue } from "@/hooks/use-flashcards";
import { cn } from "@/lib/utils";
import type { Deck, ReviewGrade, StudyCard } from "@/schemas/dashboard/flashcard-schema";
import { ApiException } from "@/types/api";

const GRADES: { grade: ReviewGrade; label: string; key: string; variant: "outline" | "default" }[] = [
  { grade: "again", label: "Errei", key: "1", variant: "outline" },
  { grade: "hard", label: "Difícil", key: "2", variant: "outline" },
  { grade: "good", label: "Bom", key: "3", variant: "default" },
  { grade: "easy", label: "Fácil", key: "4", variant: "outline" },
];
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

function Session({ initial }: { initial: StudyCard[] }) {
  const { mutate } = useSWRConfig();
  const [queue, setQueue] = useState(initial);
  const [revealed, setRevealed] = useState(false);
  const [nextDue, setNextDue] = useState<string | null>(null);
  const total = initial.length;
  const card = queue[0];

  // A fila é local durante a sessão; os contadores das listas são atualizados ao sair.
  useEffect(() => () => void invalidateResource("flashcards", mutate), [mutate]);

  const grade = useCallback((value: ReviewGrade) => {
    if (!card) return;
    setQueue((items) => items.slice(1));
    setRevealed(false);
    flashcardsApi.review(card.id, value).then(
      (result) => setNextDue((current) => (current && current < result.dueAt ? current : result.dueAt)),
      (error) => {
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

  if (!card) {
    return (
      <Dashboard.Card>
        <div role="status" className="flex flex-col items-start gap-3">
          <h2 className="text-lg font-bold tracking-tight">Revisão concluída</h2>
          <p className="text-sm text-muted-foreground">
            Você revisou {total} {total === 1 ? "cartão" : "cartões"}.
            {nextDue ? ` Os próximos voltam a partir de ${day(nextDue)}.` : ""}
          </p>
          <Button nativeButton={false} render={<Link href="/dashboard/flashcards" />}>Voltar aos baralhos</Button>
        </div>
      </Dashboard.Card>
    );
  }

  return (
    <Dashboard.Card>
      <div className="flex items-center justify-between gap-3 text-xs font-medium text-muted-foreground tabular-nums">
        <span>{total - queue.length + 1} de {total}</span>
        <span aria-hidden className="h-1.5 w-32 overflow-hidden rounded-full bg-foreground/[0.06]">
          <span className="block h-full rounded-full bg-primary transition-[width] motion-reduce:transition-none" style={{ width: `${((total - queue.length) / total) * 100}%` }} />
        </span>
      </div>
      <div className="flex min-h-56 flex-col justify-center gap-5 rounded-[22px] bg-foreground/[0.035] p-5 sm:p-8">
        <p className="text-xl leading-snug font-bold tracking-tight text-balance break-words sm:text-2xl">{card.front}</p>
        <div aria-live="polite" className="min-h-0">
          {revealed && (
            <p className="border-t border-foreground/10 pt-5 text-base leading-relaxed break-words whitespace-pre-line text-foreground/90 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-200">
              <span className="sr-only">Resposta: </span>{card.back}
            </p>
          )}
        </div>
      </div>
      {revealed ? (
        <div role="group" aria-label="Como foi a sua resposta" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {GRADES.map((item) => (
            <Button key={item.grade} variant={item.variant} size="lg" className="h-12" aria-keyshortcuts={item.key} aria-label={`${item.label} (tecla ${item.key})`} onClick={() => grade(item.grade)}>
              {item.label}<kbd aria-hidden className="ml-1 text-xs font-medium opacity-60">{item.key}</kbd>
            </Button>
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
  const { deck, error } = useDeck(id);
  const { study, error: studyError } = useStudyQueue(id);
  const failed = error ?? studyError;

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
      {study.cards.length > 0 ? <Session initial={study.cards} /> : <CardList deck={deck} />}
    </Shell>
  );
}
