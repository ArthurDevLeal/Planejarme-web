"use client";

import { apiClient } from "@/api/client";
import { invalidateResource } from "@/api/invalidate";
import { routes } from "@/api/routes";
import {
  createNotificationSchema,
  notificationSchema,
  updateNotificationSchema,
  type CreateNotificationInput,
  type UpdateNotificationInput,
} from "@/schemas/dashboard/notification-schema";
import useSWR from "swr";
import useSWRMutation from "swr/mutation";
import * as v from "valibot";

const listSchema = v.array(notificationSchema);
function useNotificationList(path: string | null) {
  const { data, error, isLoading, isValidating, mutate } = useSWR(path, (key: string) =>
    apiClient(key).then((value) => v.parse(listSchema, value)),
  );
  return { notifications: data, error, isLoading, isValidating, refetch: mutate };
}
export function useNotifications(userId: string | undefined) {
  return useNotificationList(userId ? routes.notifications.byUser(userId) : null);
}
export function useUnreadNotifications(userId: string | undefined) {
  return useNotificationList(userId ? routes.notifications.unreadByUser(userId) : null);
}
export function useNotification(notificationId: string | undefined) {
  const key = notificationId ? routes.notifications.byId(notificationId) : null;
  const { data, error, isLoading, mutate } = useSWR(key, (path: string) =>
    apiClient(path).then((value) => v.parse(notificationSchema, value)),
  );
  return { notification: data, error, isLoading, refetch: mutate };
}
export function useCreateNotification() {
  const { trigger, isMutating, error, data } = useSWRMutation(
    routes.notifications.collection,
    async (path: string, { arg }: { arg: CreateNotificationInput }) => {
      const value = await apiClient(path, {
        method: "POST",
        body: JSON.stringify(v.parse(createNotificationSchema, arg)),
      });
      return v.parse(notificationSchema, value);
    },
    { onSuccess: () => invalidateResource("/notifications") },
  );
  return { createNotification: trigger, createdNotification: data, error, isCreating: isMutating };
}
export function useUpdateNotification(notificationId: string) {
  const { trigger, isMutating, error, data } = useSWRMutation(
    routes.notifications.byId(notificationId),
    async (path: string, { arg }: { arg: UpdateNotificationInput }) => {
      const value = await apiClient(path, {
        method: "PUT",
        body: JSON.stringify(v.parse(updateNotificationSchema, arg)),
      });
      return v.parse(notificationSchema, value);
    },
    { onSuccess: () => invalidateResource("/notifications") },
  );
  return { updateNotification: trigger, updatedNotification: data, error, isUpdating: isMutating };
}
export function useMarkNotificationAsRead(notificationId: string) {
  const { trigger, isMutating, error, data } = useSWRMutation(
    routes.notifications.markAsRead(notificationId),
    (path: string) =>
      apiClient(path, { method: "PATCH" }).then((value) => v.parse(notificationSchema, value)),
    { onSuccess: () => invalidateResource("/notifications") },
  );
  return { markAsRead: trigger, updatedNotification: data, error, isMarkingAsRead: isMutating };
}
export function useDeleteNotification(notificationId: string) {
  const { trigger, isMutating, error } = useSWRMutation(
    routes.notifications.byId(notificationId),
    (path: string) => apiClient<null>(path, { method: "DELETE" }),
    { onSuccess: () => invalidateResource("/notifications") },
  );
  return { deleteNotification: trigger, error, isDeleting: isMutating };
}
