"use client";

import { apiClient } from "@/api/client";
import { invalidateResource } from "@/api/invalidate";
import { routes } from "@/api/routes";
import {
  createDisciplineSchema,
  disciplineSchema,
  updateDisciplineSchema,
  type CreateDisciplineInput,
  type UpdateDisciplineInput,
} from "@/schemas/dashboard/discipline-schema";
import useSWR from "swr";
import useSWRMutation from "swr/mutation";
import * as v from "valibot";

const listSchema = v.array(disciplineSchema);
const fetchDisciplines = (path: string) => apiClient(path).then((data) => v.parse(listSchema, data));

export function useDisciplines(userId: string | undefined) {
  const key = userId ? routes.disciplines.byUser(userId) : null;
  const { data, error, isLoading, isValidating, mutate } = useSWR(key, fetchDisciplines);
  return { disciplines: data, error, isLoading, isValidating, refetch: mutate };
}

export function useDiscipline(disciplineId: string | undefined) {
  const key = disciplineId ? routes.disciplines.byId(disciplineId) : null;
  const { data, error, isLoading, mutate } = useSWR(key, (path: string) =>
    apiClient(path).then((value) => v.parse(disciplineSchema, value)),
  );
  return { discipline: data, error, isLoading, refetch: mutate };
}

export function useCreateDiscipline() {
  const { trigger, isMutating, error, data } = useSWRMutation(
    routes.disciplines.collection,
    async (path: string, { arg }: { arg: CreateDisciplineInput }) => {
      const payload = v.parse(createDisciplineSchema, arg);
      const value = await apiClient(path, { method: "POST", body: JSON.stringify(payload) });
      return v.parse(disciplineSchema, value);
    },
    { onSuccess: () => invalidateResource("/disciplines") },
  );
  return { createDiscipline: trigger, createdDiscipline: data, error, isCreating: isMutating };
}

export function useUpdateDiscipline(disciplineId: string) {
  const { trigger, isMutating, error, data } = useSWRMutation(
    routes.disciplines.byId(disciplineId),
    async (path: string, { arg }: { arg: UpdateDisciplineInput }) => {
      const payload = v.parse(updateDisciplineSchema, arg);
      const value = await apiClient(path, { method: "PUT", body: JSON.stringify(payload) });
      return v.parse(disciplineSchema, value);
    },
    { onSuccess: () => invalidateResource("/disciplines") },
  );
  return { updateDiscipline: trigger, updatedDiscipline: data, error, isUpdating: isMutating };
}

export function useDeleteDiscipline(disciplineId: string) {
  const { trigger, isMutating, error } = useSWRMutation(
    routes.disciplines.byId(disciplineId),
    (path: string) => apiClient<null>(path, { method: "DELETE" }),
    { onSuccess: () => invalidateResource("/disciplines") },
  );
  return { deleteDiscipline: trigger, error, isDeleting: isMutating };
}
