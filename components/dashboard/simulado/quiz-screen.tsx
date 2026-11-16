"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { IconArrowLeft, IconCheck, IconChevronLeft, IconChevronRight, IconX } from "@tabler/icons-react";
import { disciplinesApi } from "@/api/resources";
import { routes } from "@/api/routes";
import { Dashboard } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { useApiQuery } from "@/hooks/use-api";
import { useQuiz, useRetryQuiz, useSubmitQuiz } from "@/hooks/use-quizzes";
import { formatQuizScore } from "@/lib/quiz-offer";
import { cn } from "@/lib/utils";
import type { Quiz, QuizQuestion } from "@/schemas/dashboard/quiz-schema";
import { ApiException } from "@/types/api";
import { QuizAction } from "./quiz-action";

const LETTERS = ["A", "B", "C", "D"];
const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;
const failure = (error: unknown, fallback: string) => (error instanceof ApiException ? error.message : fallback);
const disciplineHref = (id: string, tab?: string) => `/dashboard/disciplinas/${encodeURIComponent(id)}${tab ? `?aba=${tab}` : ""}`;

function BackLink({ disciplineId }: { disciplineId?: string }) {
  return (
    <Button variant="secondary" nativeButton={false} render={<Link href={disciplineId ? disciplineHref(disciplineId) : "/dashboard/disciplinas"} />}>
      <IconArrowLeft /> {disciplineId ? "Disciplina" : "Disciplinas"}
    </Button>
  );
}

function AnswerQuestion({ question, index, total, chosen, onChoose, hidden }: {
  question: QuizQuestion; index: number; total: number; chosen: number | undefined; onChoose: (option: number) => void; hidden: boolean;
}) {
  return (
    // No celular só a questão atual aparece; no desktop todas ficam em lista.
    <fieldset className={cn("flex min-w-0 flex-col gap-3", hidden && "max-md:hidden")}>
      <legend id={`q-${question.id}`} tabIndex={-1} className="mb-3 flex flex-col gap-1 outline-none">
        <span className="text-xs font-medium text-muted-foreground tabular-nums">Questão {index + 1} de {total}</span>
        <span className="text-base font-semibold leading-snug text-pretty">{question.prompt}</span>
      </legend>
      {question.options.map((option, optionIndex) => (
        <label
          key={optionIndex}
          className="flex min-h-12 cursor-pointer items-start gap-3 rounded-[18px] bg-foreground/[0.035] px-4 py-3 text-sm ring-1 ring-transparent transition-colors hover:bg-foreground/[0.06] has-checked:bg-primary/[0.08] has-checked:ring-primary/60 has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50"
        >
          <input type="radio" name={question.id} value={optionIndex} checked={chosen === optionIndex} onChange={() => onChoose(optionIndex)} className="peer sr-only" />
          <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-full bg-card text-xs font-semibold text-muted-foreground shadow-[0_1px_2px_rgb(20_40_100/0.1)] peer-checked:bg-primary peer-checked:text-primary-foreground">{LETTERS[optionIndex]}</span>
          <span className="min-w-0 pt-0.5">{option}</span>
        </label>
      ))}
    </fieldset>
  );
}

function ReviewQuestion({ question, index, chosen, materialTitle, disciplineId }: {
  question: QuizQuestion; index: number; chosen: number | null; materialTitle?: string; disciplineId: string;
}) {
  const right = chosen !== null && chosen === question.answerIndex;
  const verdict = chosen === null ? "Em branco" : right ? "Acertou" : "Errou";
  return (
    <li className="flex min-w-0 flex-col gap-3 border-t border-foreground/[0.06] pt-5 first:border-t-0 first:pt-0">
      <div className="flex flex-col gap-1">
        <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground tabular-nums">
          Questão {index + 1}
          <span className={cn("rounded-full px-2 py-0.5 font-semibold", right ? "bg-affirmative/12 text-affirmative" : "bg-destructive/12 text-[#C62F35]")}>{verdict}</span>
        </p>
        <p className="text-base font-semibold leading-snug text-pretty">{question.prompt}</p>
      </div>
      <ul className="flex flex-col gap-2">
        {question.options.map((option, optionIndex) => {
          const correct = optionIndex === question.answerIndex;
          const wrongPick = optionIndex === chosen && !correct;
          return (
            <li key={optionIndex} className={cn(
              "flex min-h-12 items-start gap-3 rounded-[18px] px-4 py-3 text-sm",
              correct ? "bg-affirmative/12" : wrongPick ? "bg-destructive/10" : "bg-foreground/[0.035] text-muted-foreground",
            )}>
              <span aria-hidden className={cn(
                "grid size-6 shrink-0 place-items-center rounded-full text-xs font-semibold",
                correct ? "bg-affirmative text-white" : wrongPick ? "bg-destructive text-white" : "bg-card shadow-[0_1px_2px_rgb(20_40_100/0.1)]",
              )}>
                {correct ? <IconCheck className="size-3.5" stroke={2.6} /> : wrongPick ? <IconX className="size-3.5" stroke={2.6} /> : LETTERS[optionIndex]}
              </span>
              <span className="min-w-0 flex-1 pt-0.5">
                {option}
                {correct && <span className="ml-2 text-xs font-semibold text-affirmative">Correta</span>}
                {wrongPick && <span className="ml-2 text-xs font-semibold text-[#C62F35]">Sua resposta</span>}
              </span>
            </li>
          );
        })}
      </ul>
      {question.explanation && <p className="text-sm text-pretty">{question.explanation}</p>}
      {materialTitle && (
        <p className="text-xs text-muted-foreground">
          Do material:{" "}
          <Link href={disciplineHref(disciplineId, "materiais")} className="font-semibold text-primary underline-offset-4 hover:underline">{materialTitle}</Link>
        </p>
      )}
    </li>
  );
}

function Answering({ quiz, onDone }: { quiz: Quiz; onDone: (quiz: Quiz) => void }) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [current, setCurrent] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { submitQuiz, isSubmitting } = useSubmitQuiz(quiz.id);
  const total = quiz.questions.length;
  const answered = quiz.questions.filter((question) => answers[question.id] !== undefined).length;
  const missing = total - answered;

  function go(index: number) {
    setCurrent(index);
    // Leva o foco (e o leitor de tela) para o enunciado da nova questão.
    setTimeout(() => document.getElementById(`q-${quiz.questions[index].id}`)?.focus());
  }

  async function submit() {
    setConfirming(false);
    setError(null);
    try {
      const result = await submitQuiz(Object.entries(answers).map(([questionId, chosenIndex]) => ({ questionId, chosenIndex })));
      onDone(result);
      window.scrollTo({ top: 0 });
    } catch (cause) {
      setError(failure(cause, "Não foi possível entregar. Suas respostas continuam aqui; tente de novo."));
    }
  }
  const deliver = () => (missing > 0 ? setConfirming(true) : void submit());
  const last = current === total - 1;

  return (
    <Dashboard.Card aria-label="Questões">
      <div className="flex flex-col gap-8">
        {quiz.questions.map((question, index) => (
          <AnswerQuestion
            key={question.id}
            question={question}
            index={index}
            total={total}
            chosen={answers[question.id]}
            hidden={index !== current}
            onChoose={(option) => setAnswers((prev) => ({ ...prev, [question.id]: option }))}
          />
        ))}
      </div>

      {error && <p role="alert" className="rounded-[18px] bg-destructive/10 px-4 py-3 text-sm text-[#C62F35]">{error}</p>}

      {/* Celular: anterior/próxima; a última vira "Entregar". */}
      <div className="flex items-center justify-between gap-3 md:hidden">
        <Button variant="outline" className="h-12 px-4" disabled={current === 0} onClick={() => go(current - 1)}><IconChevronLeft /> Anterior</Button>
        <span className="text-center text-xs leading-tight text-muted-foreground tabular-nums">{answered} de {total}<br />respondidas</span>
        {last ? (
          <Button className="h-12 px-5" disabled={isSubmitting} onClick={deliver}>{isSubmitting ? "Entregando…" : "Entregar"}</Button>
        ) : (
          <Button variant="outline" className="h-12 px-4" onClick={() => go(current + 1)}>Próxima <IconChevronRight /></Button>
        )}
      </div>
      <div className="flex items-center justify-between gap-3 max-md:hidden">
        <span className="text-sm text-muted-foreground tabular-nums">{answered} de {total} respondidas</span>
        <Button className="px-6" disabled={isSubmitting} onClick={deliver}>{isSubmitting ? "Entregando…" : "Entregar"}</Button>
      </div>

      <Dialog open={confirming} onOpenChange={setConfirming}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{missing === 1 ? "Falta 1 questão" : `Faltam ${missing} questões`}</DialogTitle>
            <DialogDescription>Questões em branco contam como erradas. Entregar mesmo assim?</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirming(false)}>Continuar respondendo</Button>
            <Button onClick={() => void submit()}>Entregar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Dashboard.Card>
  );
}

function Result({ quiz }: { quiz: Quiz }) {
  const router = useRouter();
  const { retryQuiz, isRetrying } = useRetryQuiz(quiz.id);
  const chosen = new Map((quiz.answers ?? []).map((answer) => [answer.questionId, answer.chosenIndex]));
  const titles = new Map(quiz.materials.map((material) => [material.id, material.title]));
  const correct = quiz.questions.filter((question) => chosen.get(question.id) === question.answerIndex).length;

  async function retry() {
    try {
      const next = await retryQuiz();
      router.push(`/dashboard/simulados/${encodeURIComponent(next.id)}`);
    } catch (error) {
      toast.add({ type: "error", title: "Não foi possível refazer", description: failure(error, "Tente de novo em instantes.") });
    }
  }

  return (
    <>
      <Dashboard.Card aria-label="Resultado">
        <div className="flex flex-col gap-4 @lg/card:flex-row @lg/card:items-end @lg/card:justify-between">
          <dl className="flex flex-col gap-1">
            <dt className="text-xs font-medium text-muted-foreground">Nota</dt>
            <dd className="text-5xl font-bold tracking-tight tabular-nums">{formatQuizScore(quiz.score ?? 0)}</dd>
            <dd className="text-sm text-muted-foreground tabular-nums">{correct} de {quiz.questions.length} certas</dd>
          </dl>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" className="h-11 px-4" disabled={isRetrying} onClick={() => void retry()}>{isRetrying ? "Preparando…" : "Refazer"}</Button>
            <QuizAction label="Novo simulado" variant="default" className="h-11 px-4" disciplineId={quiz.disciplineId} evaluationId={quiz.evaluationId ?? undefined} />
          </div>
        </div>
      </Dashboard.Card>
      <Dashboard.Card aria-label="Correção">
        <ol className="flex flex-col gap-5">
          {quiz.questions.map((question, index) => (
            <ReviewQuestion
              key={question.id}
              question={question}
              index={index}
              chosen={chosen.get(question.id) ?? null}
              materialTitle={question.sourceMaterialId ? titles.get(question.sourceMaterialId) : undefined}
              disciplineId={quiz.disciplineId}
            />
          ))}
        </ol>
      </Dashboard.Card>
    </>
  );
}

export function QuizScreen({ id }: { id: string }) {
  const { quiz, error, refetch } = useQuiz(id);
  const discipline = useApiQuery(quiz ? routes.disciplines.byId(quiz.disciplineId) : null, disciplinesApi.get);
  const name = discipline.data?.name;

  if (error) {
    const missing = [403, 404].includes(error.status);
    return (
      <div className="flex h-full min-h-0 w-full flex-col gap-4">
        <Dashboard.Header headerTitle={missing ? "Simulado não encontrado" : "Simulado"} Actions={<BackLink />} />
        <Dashboard.Card><p role="alert" className="text-sm text-muted-foreground">{missing ? "Ele pode ter sido apagado ou pertencer a outra conta." : error.message}</p></Dashboard.Card>
      </div>
    );
  }
  if (!quiz) {
    return (
      <div className="flex h-full min-h-0 w-full flex-col gap-4" aria-busy>
        <Dashboard.Header headerTitle="Simulado" Actions={<BackLink />} />
        <span role="status" className="sr-only">Carregando simulado</span>
        <Dashboard.Card>{[0, 1, 2].map((item) => <Skeleton key={item} className="h-24 rounded-[22px]" />)}</Dashboard.Card>
      </div>
    );
  }

  const message = plural(quiz.questions.length, "questão", "questões");
  return (
    <div className="flex min-h-0 w-full flex-col gap-4">
      <Dashboard.Header headerTitle={name ? `Simulado de ${name}` : "Simulado"} message={message} Actions={<BackLink disciplineId={quiz.disciplineId} />} />
      <div className="flex min-w-0 flex-col gap-5">
        {quiz.status === "DONE" ? (
          <Result quiz={quiz} />
        ) : quiz.status === "READY" ? (
          <Answering quiz={quiz} onDone={(result) => void refetch(result, { revalidate: false })} />
        ) : (
          <Dashboard.Card>
            <p className="text-sm text-muted-foreground">Este simulado não foi gerado. Gere um novo; ele não contou no seu limite do mês.</p>
            <QuizAction label="Novo simulado" variant="default" className="h-11 self-start px-4" disciplineId={quiz.disciplineId} evaluationId={quiz.evaluationId ?? undefined} />
          </Dashboard.Card>
        )}
      </div>
    </div>
  );
}
