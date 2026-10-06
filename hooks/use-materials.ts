"use client";

import { apiClient } from "@/api/client";
import { invalidateResource } from "@/api/invalidate";
import { routes } from "@/api/routes";
import {
  createMaterialSchema,
  materialSchema,
  updateMaterialSchema,
  type CreateMaterialInput,
  type UpdateMaterialInput,
} from "@/schemas/dashboard/material-schema";
import useSWR from "swr";
import useSWRMutation from "swr/mutation";
import * as v from "valibot";

const listSchema = v.array(materialSchema);
function useMaterialList(path: string | null) {
  const { data, error, isLoading, isValidating, mutate } = useSWR(path, (key: string) =>
    apiClient(key).then((value) => v.parse(listSchema, value)),
  );
  return { materials: data, error, isLoading, isValidating, refetch: mutate };
}
export function useMaterialsByUser(userId: string | undefined) {
  return useMaterialList(userId ? routes.materials.byUser(userId) : null);
}
export function useMaterialsByDiscipline(disciplineId: string | undefined) {
  return useMaterialList(disciplineId ? routes.materials.byDiscipline(disciplineId) : null);
}
export function useMaterial(materialId: string | undefined) {
  const key = materialId ? routes.materials.byId(materialId) : null;
  const { data, error, isLoading, mutate } = useSWR(key, (path: string) =>
    apiClient(path).then((value) => v.parse(materialSchema, value)),
  );
  return { material: data, error, isLoading, refetch: mutate };
}
export function useCreateMaterial() {
  const { trigger, isMutating, error, data } = useSWRMutation(
    routes.materials.collection,
    async (path: string, { arg }: { arg: CreateMaterialInput }) => {
      const value = await apiClient(path, {
        method: "POST",
        body: JSON.stringify(v.parse(createMaterialSchema, arg)),
      });
      return v.parse(materialSchema, value);
    },
    { onSuccess: () => invalidateResource("/materials") },
  );
  return { createMaterial: trigger, createdMaterial: data, error, isCreating: isMutating };
}
export function useUpdateMaterial(materialId: string) {
  const { trigger, isMutating, error, data } = useSWRMutation(
    routes.materials.byId(materialId),
    async (path: string, { arg }: { arg: UpdateMaterialInput }) => {
      const value = await apiClient(path, {
        method: "PUT",
        body: JSON.stringify(v.parse(updateMaterialSchema, arg)),
      });
      return v.parse(materialSchema, value);
    },
    { onSuccess: () => invalidateResource("/materials") },
  );
  return { updateMaterial: trigger, updatedMaterial: data, error, isUpdating: isMutating };
}
export function useDeleteMaterial(materialId: string) {
  const { trigger, isMutating, error } = useSWRMutation(
    routes.materials.byId(materialId),
    (path: string) => apiClient<null>(path, { method: "DELETE" }),
    { onSuccess: () => invalidateResource("/materials") },
  );
  return { deleteMaterial: trigger, error, isDeleting: isMutating };
}
