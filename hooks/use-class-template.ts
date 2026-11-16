"use client";
import { classTemplatesApi } from "@/api/resources";
import { routes } from "@/api/routes";
import { useApiMutation, useApiQuery } from "@/hooks/use-api";

export function useClassTemplate(disciplineId: string) {
  const key = routes.disciplines.classTemplate(disciplineId);
  const { data, ...state } = useApiQuery(key, classTemplatesApi.get);
  const create = useApiMutation(key, () => classTemplatesApi.create(disciplineId), "disciplines");
  const revoke = useApiMutation(key, () => classTemplatesApi.revoke(disciplineId), "disciplines");
  return {
    template: data,
    ...state,
    createTemplate: create.trigger,
    revokeTemplate: revoke.trigger,
    isSaving: create.isMutating || revoke.isMutating,
  };
}

export function useClassPreview(token: string) {
  const { data, ...state } = useApiQuery(routes.classTemplates.preview(token), classTemplatesApi.preview, {
    revalidateOnFocus: false,
  });
  return { preview: data, ...state };
}

export function useImportClass(token: string) {
  const { trigger, isMutating } = useApiMutation(routes.classTemplates.import(token), () => classTemplatesApi.import(token), "disciplines");
  return { importClass: trigger, isImporting: isMutating };
}
