"use client";

import { useUserDashboard } from "@/hooks/use-user-dashboard";
import { academicDate } from "@/lib/academic-date";
import { nearestQuizOffer, quizOfferWhen } from "@/lib/quiz-offer";
import { QuizAction } from "./quiz-action";

/** Uma linha na Visão hoje para a prova sem nota mais próxima (até 7 dias). Mesma chave SWR da tela: não faz pedido a mais. */
export function TodayQuizOffer() {
  const { dashboard } = useUserDashboard({ include: ["schedules", "evaluations"], tasks: true });
  if (!dashboard) return null;
  const today = dashboard.today ?? academicDate();
  const evaluations = dashboard.disciplines.flatMap((discipline) =>
    (discipline.evaluations ?? []).map((item) => ({ ...item, disciplineName: discipline.name })),
  );
  const target = nearestQuizOffer(evaluations, today);
  if (!target) return null;

  return (
    <div className="flex min-w-0 flex-col gap-3 border-t border-foreground/[0.06] pt-4 @lg/card:flex-row @lg/card:items-center @lg/card:justify-between">
      <p className="min-w-0 text-sm text-muted-foreground">
        <span className="font-semibold text-foreground">{target.title} de {target.disciplineName} {quizOfferWhen(target.date, today)}.</span>{" "}
        Gerar simulado com seus materiais?
      </p>
      <QuizAction disciplineId={target.disciplineId} evaluationId={target.id} evaluationTitle={target.title} className="h-11 shrink-0 px-4" />
    </div>
  );
}
