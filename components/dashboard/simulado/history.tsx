"use client";

import Link from "next/link";
import { Fragment } from "react";
import { useQuizzes } from "@/hooks/use-quizzes";
import { formatQuizScore } from "@/lib/quiz-offer";

const day = (iso: string) => new Date(iso).toLocaleDateString("pt-BR", { day: "numeric", month: "short", timeZone: "America/Sao_Paulo" }).replace(".", "");

/** Linha discreta com as tentativas da disciplina; some quando não há simulados. */
export function QuizHistory({ disciplineId }: { disciplineId: string }) {
  const { quizzes } = useQuizzes(disciplineId);
  const shown = (quizzes ?? []).filter((quiz) => quiz.status !== "FAILED").slice(0, 6);
  if (shown.length === 0) return null;
  return (
    <p className="text-sm text-muted-foreground">
      <span className="font-medium text-foreground">Simulados: </span>
      {shown.map((quiz, index) => (
        <Fragment key={quiz.id}>
          {index > 0 && " · "}
          <Link href={`/dashboard/simulados/${encodeURIComponent(quiz.id)}`} className="underline-offset-4 hover:text-primary hover:underline">
            {quiz.score === null
              ? <>a responder, {day(quiz.createdAt)}</>
              : <><span className="font-semibold text-foreground tabular-nums">{formatQuizScore(quiz.score)}</span> em {day(quiz.createdAt)}</>}
          </Link>
        </Fragment>
      ))}
    </p>
  );
}
