"use client";

import { apiClient } from "@/api/client";
import { invalidateResource } from "@/api/invalidate";
import { routes } from "@/api/routes";
import {
  createInboxItemSchema,
  inboxItemSchema,
  updateInboxItemSchema,
  type CreateInboxItemInput,
  type UpdateInboxItemInput,
} from "@/schemas/dashboard/inbox-item-schema";
import useSWR from "swr";
import useSWRMutation from "swr/mutation";
import * as v from "valibot";

const listSchema = v.array(inboxItemSchema);
export function useInboxItems(userId: string | undefined) {
  const key = userId ? routes.inboxItems.byUser(userId) : null;
  const { data, error, isLoading, isValidating, mutate } = useSWR(key, (path: string) =>
    apiClient(path).then((value) => v.parse(listSchema, value)),
  );
  return { inboxItems: data, error, isLoading, isValidating, refetch: mutate };
}
export function useInboxItem(itemId: string | undefined) {
  const key = itemId ? routes.inboxItems.byId(itemId) : null;
  const { data, error, isLoading, mutate } = useSWR(key, (path: string) =>
    apiClient(path).then((value) => v.parse(inboxItemSchema, value)),
  );
  return { inboxItem: data, error, isLoading, refetch: mutate };
}
export function useCreateInboxItem() {
  const { trigger, isMutating, error, data } = useSWRMutation(
    routes.inboxItems.collection,
    async (path: string, { arg }: { arg: CreateInboxItemInput }) => {
      const value = await apiClient(path, {
        method: "POST",
        body: JSON.stringify(v.parse(createInboxItemSchema, arg)),
      });
      return v.parse(inboxItemSchema, value);
    },
    { onSuccess: () => invalidateResource("/inbox-items") },
  );
  return { createInboxItem: trigger, createdInboxItem: data, error, isCreating: isMutating };
}
export function useUpdateInboxItem(itemId: string) {
  const { trigger, isMutating, error, data } = useSWRMutation(
    routes.inboxItems.byId(itemId),
    async (path: string, { arg }: { arg: UpdateInboxItemInput }) => {
      const value = await apiClient(path, {
        method: "PUT",
        body: JSON.stringify(v.parse(updateInboxItemSchema, arg)),
      });
      return v.parse(inboxItemSchema, value);
    },
    { onSuccess: () => invalidateResource("/inbox-items") },
  );
  return { updateInboxItem: trigger, updatedInboxItem: data, error, isUpdating: isMutating };
}
export function useDeleteInboxItem(itemId: string) {
  const { trigger, isMutating, error } = useSWRMutation(
    routes.inboxItems.byId(itemId),
    (path: string) => apiClient<null>(path, { method: "DELETE" }),
    { onSuccess: () => invalidateResource("/inbox-items") },
  );
  return { deleteInboxItem: trigger, error, isDeleting: isMutating };
}
