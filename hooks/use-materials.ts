"use client";
import { materialsApi } from "@/api/resources";
import { routes } from "@/api/routes";
import { useApiQuery, useApiMutation } from "@/hooks/use-api";

export function useMaterialsByUser(id: string | null | undefined) {
  const key = id?.trim() ? routes.materials.byUser(id) : null;
  const { data, ...state } = useApiQuery(key, materialsApi.list);
  return { materials: data, ...state };
}

export function useMaterialsByDiscipline(id: string | null | undefined) {
  const key = id?.trim() ? routes.materials.byDiscipline(id) : null;
  const { data, ...state } = useApiQuery(key, materialsApi.list);
  return { materials: data, ...state };
}

export function useMaterial(id: string | null | undefined) {
  const key = id?.trim() ? routes.materials.byId(id) : null;
  const { data, ...state } = useApiQuery(key, materialsApi.get);
  return { material: data, ...state };
}

export function useCreateMaterial() {
  const { trigger, isMutating, error, data, reset } = useApiMutation(
    routes.materials.collection,
    materialsApi.create,
    "materials",
  );
  return {
    createMaterial: trigger,
    isCreating: isMutating,
    error,
    reset,
    createdMaterial: data,
  };
}

export function useUpdateMaterial(id: string) {
  const { trigger, isMutating, error, data, reset } = useApiMutation(
    routes.materials.byId(id),
    (input: Parameters<typeof materialsApi.update>[1]) =>
      materialsApi.update(id, input),
    "materials",
  );
  return {
    updateMaterial: trigger,
    isUpdating: isMutating,
    error,
    reset,
    updatedMaterial: data,
  };
}

export function useDeleteMaterial(id: string) {
  const { trigger, isMutating, error, reset } = useApiMutation(
    routes.materials.byId(id),
    () => materialsApi.remove(id),
    "materials",
  );
  return { deleteMaterial: trigger, isDeleting: isMutating, error, reset };
}
