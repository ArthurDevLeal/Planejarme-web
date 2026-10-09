"use client";
import { evaluationsApi } from "@/api/resources";
import { routes } from "@/api/routes";
import { useApiQuery, useApiMutation } from "@/hooks/use-api";

export function useEvaluations(id: string | null | undefined) {
  const key = id?.trim() ? routes.evaluations.byDiscipline(id) : null;
  const { data, ...state } = useApiQuery(key, evaluationsApi.list);
  return { evaluations: data, ...state };
}

export function useEvaluationSummary(id: string | null | undefined) {
  const key = id?.trim() ? routes.evaluations.summary(id) : null;
  const { data, ...state } = useApiQuery(key, evaluationsApi.summary);
  return { summary: data, ...state };
}

export function useEvaluation(id: string | null | undefined) {
  const key = id?.trim() ? routes.evaluations.byId(id) : null;
  const { data, ...state } = useApiQuery(key, evaluationsApi.get);
  return { evaluation: data, ...state };
}

export function useCreateEvaluation() {
  const { trigger, isMutating, error, data, reset } = useApiMutation(
    routes.evaluations.collection,
    evaluationsApi.create,
    "evaluations",
  );
  return {
    createEvaluation: trigger,
    isCreating: isMutating,
    error,
    reset,
    createdEvaluation: data,
  };
}

export function useUpdateEvaluation(id: string) {
  const { trigger, isMutating, error, data, reset } = useApiMutation(
    routes.evaluations.byId(id),
    (input: Parameters<typeof evaluationsApi.update>[1]) =>
      evaluationsApi.update(id, input),
    "evaluations",
  );
  return {
    updateEvaluation: trigger,
    isUpdating: isMutating,
    error,
    reset,
    updatedEvaluation: data,
  };
}

export function useDeleteEvaluation(id: string) {
  const { trigger, isMutating, error, reset } = useApiMutation(
    routes.evaluations.byId(id),
    () => evaluationsApi.remove(id),
    "evaluations",
  );
  return { deleteEvaluation: trigger, isDeleting: isMutating, error, reset };
}
