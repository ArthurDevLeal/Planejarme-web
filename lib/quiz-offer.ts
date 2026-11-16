import { shiftDate } from "@/lib/academic-date";
import { getTaskDateKey } from "@/lib/pendencias-helpers";

/** Janela em que o simulado é oferecido: da prova de hoje até a de daqui a 7 dias. */
export const QUIZ_OFFER_DAYS = 7;

type EvaluationLike = { id: string; title: string; date: string; score: number | null };

export function isQuizOfferable(evaluation: EvaluationLike, today: string): boolean {
  const day = getTaskDateKey(evaluation.date);
  return evaluation.score === null && day >= today && day <= shiftDate(today, QUIZ_OFFER_DAYS);
}

/** A avaliação sem nota mais próxima dentro da janela, ou null. */
export function nearestQuizOffer<T extends EvaluationLike>(evaluations: T[], today: string): T | null {
  return evaluations
    .filter((item) => isQuizOfferable(item, today))
    .sort((a, b) => a.date.localeCompare(b.date))[0] ?? null;
}

export function quizOfferWhen(date: string, today: string): string {
  const days = Math.round((Date.parse(getTaskDateKey(date)) - Date.parse(today)) / 86_400_000);
  if (days <= 0) return "hoje";
  if (days === 1) return "amanhã";
  return `em ${days} dias`;
}

export const formatQuizScore = (score: number) =>
  score.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
