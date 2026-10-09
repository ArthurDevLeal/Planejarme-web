"use client";
import { disciplinesApi } from "@/api/resources";
import { routes } from "@/api/routes";
import { useApiQuery, useApiMutation } from "@/hooks/use-api";

export function useDisciplines(id: string | null | undefined) {
  const key = id?.trim() ? routes.disciplines.byUser(id) : null;
  const { data, ...state } = useApiQuery(key, disciplinesApi.list);
  return { disciplines: data, ...state };
}

export function useDiscipline(id: string | null | undefined) {
  const key = id?.trim() ? routes.disciplines.byId(id) : null;
  const { data, ...state } = useApiQuery(key, disciplinesApi.get);
  return { discipline: data, ...state };
}

export function useCreateDiscipline() {
  const { trigger, isMutating, error, data, reset } = useApiMutation(
    routes.disciplines.collection,
    disciplinesApi.create,
    "disciplines",
  );
  return {
    createDiscipline: trigger,
    isCreating: isMutating,
    error,
    reset,
    createdDiscipline: data,
  };
}

export function useUpdateDiscipline(id: string) {
  const { trigger, isMutating, error, data, reset } = useApiMutation(
    routes.disciplines.byId(id),
    (input: Parameters<typeof disciplinesApi.update>[1]) =>
      disciplinesApi.update(id, input),
    "disciplines",
  );
  return {
    updateDiscipline: trigger,
    isUpdating: isMutating,
    error,
    reset,
    updatedDiscipline: data,
  };
}

export function useDeleteDiscipline(id: string) {
  const { trigger, isMutating, error, reset } = useApiMutation(
    routes.disciplines.byId(id),
    () => disciplinesApi.remove(id),
    "disciplines",
  );
  return { deleteDiscipline: trigger, isDeleting: isMutating, error, reset };
}
