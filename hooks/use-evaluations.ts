"use client";

import { apiClient } from "@/api/client";
import { invalidateResource } from "@/api/invalidate";
import { routes } from "@/api/routes";
import {
  createEvaluationSchema,
  evaluationSchema,
  evaluationSummarySchema,
  updateEvaluationSchema,
  type CreateEvaluationInput,
  type UpdateEvaluationInput,
} from "@/schemas/dashboard/evaluation-schema";
import useSWR from "swr";
import useSWRMutation from "swr/mutation";
import * as v from "valibot";

const listSchema = v.array(evaluationSchema);
export function useEvaluations(disciplineId: string | undefined) {
  const key = disciplineId ? routes.evaluations.byDiscipline(disciplineId) : null;
  const { data, error, isLoading, isValidating, mutate } = useSWR(key, (path: string) =>
    apiClient(path).then((value) => v.parse(listSchema, value)),
  );
  return { evaluations: data, error, isLoading, isValidating, refetch: mutate };
}

export function useEvaluationSummary(disciplineId: string | undefined) {
  const key = disciplineId ? routes.evaluations.summary(disciplineId) : null;
  const { data, error, isLoading, mutate } = useSWR(key, (path: string) =>
    apiClient(path).then((value) => v.parse(evaluationSummarySchema, value)),
  );
  return { summary: data, error, isLoading, refetch: mutate };
}

export function useEvaluation(evaluationId: string | undefined) {
  const key = evaluationId ? routes.evaluations.byId(evaluationId) : null;
  const { data, error, isLoading, mutate } = useSWR(key, (path: string) =>
    apiClient(path).then((value) => v.parse(evaluationSchema, value)),
  );
  return { evaluation: data, error, isLoading, refetch: mutate };
}

export function useCreateEvaluation() {
  const { trigger, isMutating, error, data } = useSWRMutation(
    routes.evaluations.collection,
    async (path: string, { arg }: { arg: CreateEvaluationInput }) => {
      const payload = v.parse(createEvaluationSchema, arg);
      const value = await apiClient(path, { method: "POST", body: JSON.stringify(payload) });
      return v.parse(evaluationSchema, value);
    },
    { onSuccess: () => invalidateResource("/evaluations") },
  );
  return { createEvaluation: trigger, createdEvaluation: data, error, isCreating: isMutating };
}

export function useUpdateEvaluation(evaluationId: string) {
  const { trigger, isMutating, error, data } = useSWRMutation(
    routes.evaluations.byId(evaluationId),
    async (path: string, { arg }: { arg: UpdateEvaluationInput }) => {
      const payload = v.parse(updateEvaluationSchema, arg);
      const value = await apiClient(path, { method: "PUT", body: JSON.stringify(payload) });
      return v.parse(evaluationSchema, value);
    },
    { onSuccess: () => invalidateResource("/evaluations") },
  );
  return { updateEvaluation: trigger, updatedEvaluation: data, error, isUpdating: isMutating };
}

export function useDeleteEvaluation(evaluationId: string) {
  const { trigger, isMutating, error } = useSWRMutation(
    routes.evaluations.byId(evaluationId),
    (path: string) => apiClient<null>(path, { method: "DELETE" }),
    { onSuccess: () => invalidateResource("/evaluations") },
  );
  return { deleteEvaluation: trigger, error, isDeleting: isMutating };
}
