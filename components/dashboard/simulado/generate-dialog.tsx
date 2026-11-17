"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useSWRConfig } from "swr";
import { IconCheck, IconLoader2 } from "@tabler/icons-react";
import { invalidateResource } from "@/api/invalidate";
import { quizzesApi } from "@/api/resources";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { SegmentedSwitch } from "@/components/ui/segmented-switch";
import { Skeleton } from "@/components/ui/skeleton";
import { openUpgrade } from "@/components/dashboard/upgrade/open-upgrade";
import { useBilling } from "@/hooks/use-user";
import { useMaterialsByDiscipline } from "@/hooks/use-materials";
import { useQuizzes } from "@/hooks/use-quizzes";
import { getFileKind } from "@/lib/arquivos-helpers";
import { cn } from "@/lib/utils";
import { QUIZ_SIZES, type QuizLevel, type QuizSize } from "@/schemas/dashboard/quiz-schema";
import { ApiException, ErrorCode } from "@/types/api";

// A API só extrai texto de PDF, Word e texto puro; o resto aparece, mas começa desmarcado.
const READABLE = new Set(["pdf", "word", "text"]);
// Tempos aproximados das etapas reais da geração (extrair texto, chamar o modelo, validar a saída).
const STEP_AT_MS = [0, 5_000, 28_000];
const LEVEL_OPTIONS: { value: QuizLevel; label: string }[] = [
  { value: "BASIC", label: "Básico" },
  { value: "MEDIUM", label: "Intermediário" },
  { value: "ADVANCED", label: "Avançado" },
];
const LEVEL_HINT: Record<QuizLevel, string> = {
  BASIC: "Enunciados curtos e diretos: definições, fórmulas e propriedades.",
  MEDIUM: "Aplica o conceito num exemplo ou cálculo simples.",
  ADVANCED: "Enunciados longos com uma situação para interpretar, como em prova difícil. Demora mais para gerar.",
};
const SIZE_OPTIONS = QUIZ_SIZES.map((size) => ({ value: String(size) as `${QuizSize}`, label: `${size} questões` }));
const renews = (iso: string) => new Date(iso).toLocaleDateString("pt-BR", { day: "numeric", month: "short", timeZone: "America/Sao_Paulo" });

export interface GenerateQuizDialogProps {
  disciplineId: string;
  evaluationId?: string;
  evaluationTitle?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function GenerateQuizDialog({ disciplineId, evaluationId, evaluationTitle, open, onOpenChange }: GenerateQuizDialogProps) {
  const router = useRouter();
  const { mutate } = useSWRConfig();
  const { materials, isLoading: loadingMaterials } = useMaterialsByDiscipline(open ? disciplineId : null);
  const { usage } = useQuizzes(open ? disciplineId : null);
  const { billing } = useBilling();
  const [picked, setPicked] = useState<Set<string> | null>(null);
  const [size, setSize] = useState<`${QuizSize}`>("10");
  const [level, setLevel] = useState<QuizLevel>("MEDIUM");
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<number | null>(null);
  const abort = useRef<AbortController | null>(null);

  const list = materials ?? [];
  const chosen = picked ?? new Set(list.filter((item) => READABLE.has(getFileKind(item))).map((item) => item.id));
  const generating = step !== null;
  const exhausted = usage ? usage.used >= usage.limit : false;

  useEffect(() => () => abort.current?.abort(), []);
  useEffect(() => {
    if (!generating) return;
    const timers = STEP_AT_MS.slice(1).map((ms, index) => setTimeout(() => setStep(index + 1), ms));
    return () => timers.forEach(clearTimeout);
  }, [generating]);

  function change(next: boolean) {
    if (!next) {
      // Fechar no meio cancela a espera; o simulado que a API terminar aparece no histórico.
      abort.current?.abort();
      if (generating) void invalidateResource("quizzes", mutate);
      setStep(null);
    } else {
      setPicked(null);
      setError(null);
    }
    onOpenChange(next);
  }

  function upgrade() {
    change(false);
    openUpgrade("quiz-limit");
  }

  function toggle(id: string, on: boolean) {
    const next = new Set(chosen);
    if (on) next.add(id);
    else next.delete(id);
    setPicked(next);
  }

  async function generate() {
    const controller = new AbortController();
    abort.current = controller;
    setError(null);
    setStep(0);
    try {
      const quiz = await quizzesApi.create(
        { disciplineId, evaluationId, materialIds: [...chosen], count: Number(size) as QuizSize, level },
        controller.signal,
      );
      if (controller.signal.aborted) return;
      void invalidateResource("quizzes", mutate);
      onOpenChange(false);
      router.push(`/dashboard/simulados/${encodeURIComponent(quiz.id)}`);
    } catch (cause) {
      if (controller.signal.aborted) return;
      if (cause instanceof ApiException && cause.errorCode === ErrorCode.PLAN_LIMIT_REACHED) upgrade();
      setError(cause instanceof ApiException ? cause.message : "Não foi possível gerar o simulado. Tente de novo.");
    } finally {
      if (!controller.signal.aborted) setStep(null);
    }
  }

  const steps = [`Lendo ${chosen.size} ${chosen.size === 1 ? "material" : "materiais"}`, "Escrevendo questões", "Conferindo respostas"];

  return (
    <Dialog open={open} onOpenChange={change}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Gerar simulado</DialogTitle>
          <DialogDescription>
            {evaluationTitle ? `Para ${evaluationTitle}. ` : ""}As questões saem só do que está nos materiais marcados.
          </DialogDescription>
        </DialogHeader>

        {generating ? (
          <div className="flex flex-col gap-4">
            <p aria-live="polite" className="flex items-center gap-2 text-base font-semibold">
              <IconLoader2 aria-hidden className="size-5 animate-spin text-primary" />
              {steps[step]}
            </p>
            <ol className="flex flex-col gap-2 text-sm" aria-label="Etapas">
              {steps.map((label, index) => (
                <li key={label} className={cn("flex items-center gap-2", index <= step ? "text-foreground" : "text-muted-foreground")}>
                  {index < step ? <IconCheck aria-hidden className="size-4 text-primary" stroke={2.2} /> : <span aria-hidden className="size-4" />}
                  {label}
                  {index < step && <span className="sr-only">(concluído)</span>}
                </li>
              ))}
            </ol>
            <p className="text-xs text-muted-foreground">Pode levar um ou dois minutos. Se fechar, o simulado continua sendo feito e aparece no histórico da disciplina.</p>
          </div>
        ) : (
          <div className="flex min-w-0 flex-col gap-5">
            <fieldset className="flex min-w-0 flex-col gap-2">
              <legend className="mb-2 text-xs font-medium text-muted-foreground">Materiais</legend>
              {loadingMaterials ? (
                <div className="flex flex-col gap-2">{[0, 1].map((item) => <Skeleton key={item} className="h-12 rounded-[22px]" />)}</div>
              ) : list.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Esta disciplina ainda não tem materiais.{" "}
                  <Link href={`/dashboard/disciplinas/${encodeURIComponent(disciplineId)}?aba=materiais`} className="font-semibold text-primary underline-offset-4 hover:underline" onClick={() => change(false)}>Enviar um PDF ou documento</Link>
                </p>
              ) : (
                <ul className="flex max-h-64 flex-col gap-1 overflow-y-auto rounded-[22px] bg-foreground/[0.035] p-1.5">
                  {list.map((item) => (
                    <li key={item.id}>
                      <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-[16px] px-3 py-2 hover:bg-foreground/[0.04]">
                        <Checkbox checked={chosen.has(item.id)} onCheckedChange={(on) => toggle(item.id, on === true)} />
                        <span className="min-w-0 flex-1 truncate text-sm font-medium">{item.title}</span>
                        <span className="shrink-0 text-xs font-medium text-muted-foreground uppercase">{item.type}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              )}
            </fieldset>

            <div className="flex flex-col gap-2">
              <span id="quiz-level" className="text-xs font-medium text-muted-foreground">Nível</span>
              <SegmentedSwitch aria-labelledby="quiz-level" aria-describedby="quiz-level-hint" value={level} onValueChange={setLevel} options={LEVEL_OPTIONS} className="w-full [&>button]:flex-1" />
              <p id="quiz-level-hint" className="text-xs text-muted-foreground">{LEVEL_HINT[level]}</p>
            </div>

            <div className="flex flex-col gap-2">
              <span id="quiz-size" className="text-xs font-medium text-muted-foreground">Tamanho</span>
              <SegmentedSwitch aria-labelledby="quiz-size" value={size} onValueChange={setSize} options={SIZE_OPTIONS} className="w-full [&>button]:flex-1" />
            </div>

            {usage && (
              <div className="flex flex-col gap-3">
              <p className="text-xs text-muted-foreground tabular-nums">
                {exhausted
                  ? `Você usou os ${usage.limit} simulados deste mês. Renova em ${renews(usage.renewsAt)}.`
                  : `${usage.used} de ${usage.limit} simulados este mês`}
              </p>
              {exhausted && billing && billing.plan !== "PRO" && (
                <Button variant="outline" className="self-start" onClick={upgrade}>Gerar mais com o Pro</Button>
              )}
              </div>
            )}

            {error && <p role="alert" className="rounded-[18px] bg-destructive/10 px-4 py-3 text-sm text-[#C62F35]">{error}</p>}
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => change(false)}>Cancelar</Button>
          {!generating && (
            <Button onClick={() => void generate()} disabled={chosen.size === 0 || exhausted}>Gerar simulado</Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
