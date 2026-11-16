"use client";

import Link from "next/link";
import { useState } from "react";
import { IconChevronRight } from "@tabler/icons-react";
import { Dashboard } from "@/components/dashboard";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useAllQuizzes } from "@/hooks/use-quizzes";
import { useUserDashboard } from "@/hooks/use-user-dashboard";
import { formatQuizScore } from "@/lib/quiz-offer";
import { cn } from "@/lib/utils";
import { QuizAction } from "./quiz-action";

const day = (iso: string) => new Date(iso).toLocaleDateString("pt-BR", { day: "numeric", month: "short", year: "numeric", timeZone: "America/Sao_Paulo" }).replace(".", "");

/** Página Simulados: gerar para qualquer disciplina e ver todas as tentativas. */
export function SimuladosContent() {
  const { dashboard } = useUserDashboard({});
  const { quizzes, usage, isLoading } = useAllQuizzes();
  const disciplines = dashboard?.disciplines ?? [];
  const [chosen, setChosen] = useState("");
  const disciplineId = chosen || disciplines[0]?.id || "";
  const nameOf = (id: string) => disciplines.find((item) => item.id === id)?.name ?? "Disciplina de outro semestre";
  const shown = (quizzes ?? []).filter((quiz) => quiz.status !== "FAILED");

  return (
    <div className="flex h-full min-h-0 w-full flex-col gap-4">
      <Dashboard.Header headerTitle="Simulados" message="Questões feitas a partir dos seus materiais, para treinar antes da prova." />
      <div className="flex min-w-0 flex-col gap-5">
        <Dashboard.Card aria-labelledby="novo-simulado">
          <Dashboard.Card.Header>
            <Dashboard.Card.Title id="novo-simulado">Novo simulado</Dashboard.Card.Title>
            <Dashboard.Card.Description>
              Escolha a disciplina; as questões saem só dos materiais com texto (PDF, Word ou TXT).
              {usage && <> Você usou {usage.used} de {usage.limit} simulados este mês.</>}
            </Dashboard.Card.Description>
          </Dashboard.Card.Header>
          {disciplines.length === 0 ? (
            <p className="text-sm text-muted-foreground">Adicione uma disciplina e envie materiais para gerar o primeiro simulado.</p>
          ) : (
            <div className="flex flex-col gap-3 @lg/card:flex-row @lg/card:items-end">
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <Label htmlFor="quiz-discipline">Disciplina</Label>
                <select
                  id="quiz-discipline"
                  className="h-12 rounded-full bg-[rgb(255_255_255/0.92)] px-4 text-sm ring-1 ring-foreground/[0.07] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  value={disciplineId}
                  onChange={(event) => setChosen(event.target.value)}
                >
                  {disciplines.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
              </div>
              <QuizAction key={disciplineId} disciplineId={disciplineId} variant="default" size="lg" className="h-12" />
            </div>
          )}
        </Dashboard.Card>

        <Dashboard.Card aria-labelledby="historico-simulados">
          <Dashboard.Card.Header>
            <Dashboard.Card.Title id="historico-simulados">Feitos até agora</Dashboard.Card.Title>
          </Dashboard.Card.Header>
          {isLoading ? (
            <div className="flex flex-col gap-2">{[0, 1, 2].map((item) => <Skeleton key={item} className="h-16 rounded-[22px]" />)}</div>
          ) : shown.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhum simulado ainda. O primeiro aparece aqui assim que for gerado.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {shown.map((quiz) => (
                <li key={quiz.id}>
                  <Link
                    href={`/dashboard/simulados/${encodeURIComponent(quiz.id)}`}
                    className="flex min-h-16 min-w-0 items-center justify-between gap-3 rounded-[22px] bg-foreground/[0.035] p-4 outline-none transition-colors hover:bg-foreground/[0.06] focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">{nameOf(quiz.disciplineId)}</span>
                      <span className="block text-xs text-muted-foreground">{day(quiz.createdAt)} · {quiz.questionCount} questões</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2">
                      <span className={cn("text-xl font-bold tabular-nums tracking-tight", quiz.score === null && "text-sm font-medium text-primary")}>
                        {quiz.score === null ? "Responder" : formatQuizScore(quiz.score)}
                      </span>
                      <IconChevronRight aria-hidden className="size-4 text-muted-foreground" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Dashboard.Card>
      </div>
    </div>
  );
}
