"use client";
import { inboxItemsApi } from "@/api/resources";
import { routes } from "@/api/routes";
import { useApiQuery, useApiMutation } from "@/hooks/use-api";

export function useInboxItems(id: string | null | undefined) {
  const key = id?.trim() ? routes.inboxItems.byUser(id) : null;
  const { data, ...state } = useApiQuery(key, inboxItemsApi.list);
  return { inboxItems: data, ...state };
}

export function useInboxItem(id: string | null | undefined) {
  const key = id?.trim() ? routes.inboxItems.byId(id) : null;
  const { data, ...state } = useApiQuery(key, inboxItemsApi.get);
  return { inboxItem: data, ...state };
}

export function useCreateInboxItem() {
  const { trigger, isMutating, error, data, reset } = useApiMutation(
    routes.inboxItems.collection,
    inboxItemsApi.create,
    "inboxItems",
  );
  return {
    createInboxItem: trigger,
    isCreating: isMutating,
    error,
    reset,
    createdInboxItem: data,
  };
}

export function useUpdateInboxItem(id: string) {
  const { trigger, isMutating, error, data, reset } = useApiMutation(
    routes.inboxItems.byId(id),
    (input: Parameters<typeof inboxItemsApi.update>[1]) =>
      inboxItemsApi.update(id, input),
    "inboxItems",
  );
  return {
    updateInboxItem: trigger,
    isUpdating: isMutating,
    error,
    reset,
    updatedInboxItem: data,
  };
}

export function useDeleteInboxItem(id: string) {
  const { trigger, isMutating, error, reset } = useApiMutation(
    routes.inboxItems.byId(id),
    () => inboxItemsApi.remove(id),
    "inboxItems",
  );
  return { deleteInboxItem: trigger, isDeleting: isMutating, error, reset };
}
