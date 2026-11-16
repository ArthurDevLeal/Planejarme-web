"use client";
import { quizzesApi } from "@/api/resources";
import { routes } from "@/api/routes";
import { useApiMutation, useApiQuery } from "@/hooks/use-api";
import type { QuizAnswerInput } from "@/schemas/dashboard/quiz-schema";

export function useQuizzes(disciplineId: string | null | undefined) {
  const key = disciplineId?.trim() ? routes.quizzes.byDiscipline(disciplineId) : null;
  const { data, ...state } = useApiQuery(key, quizzesApi.list);
  return { quizzes: data?.quizzes, usage: data?.usage, ...state };
}

export function useQuiz(id: string | null | undefined) {
  const key = id?.trim() ? routes.quizzes.byId(id) : null;
  const { data, ...state } = useApiQuery(key, quizzesApi.get, { revalidateOnFocus: false });
  return { quiz: data, ...state };
}

export function useSubmitQuiz(id: string) {
  const { trigger, isMutating, error, reset } = useApiMutation(
    routes.quizzes.answers(id),
    (answers: QuizAnswerInput[]) => quizzesApi.submit(id, answers),
    "quizzes",
  );
  return { submitQuiz: trigger, isSubmitting: isMutating, error, reset };
}

export function useRetryQuiz(id: string) {
  const { trigger, isMutating, error, reset } = useApiMutation(
    routes.quizzes.retry(id),
    () => quizzesApi.retry(id),
    "quizzes",
  );
  return { retryQuiz: trigger, isRetrying: isMutating, error, reset };
}

/** Todos os simulados do aluno (página Simulados). */
export function useAllQuizzes() {
  const { data, ...state } = useApiQuery(routes.quizzes.collection, quizzesApi.list);
  return { quizzes: data?.quizzes, usage: data?.usage, ...state };
}
