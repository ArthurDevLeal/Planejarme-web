"use client";
import { notificationsApi } from "@/api/resources";
import { routes } from "@/api/routes";
import { useApiQuery, useApiMutation } from "@/hooks/use-api";

export function useNotifications(id: string | null | undefined) {
  const key = id?.trim() ? routes.notifications.byUser(id) : null;
  const { data, ...state } = useApiQuery(key, notificationsApi.list);
  return { notifications: data, ...state };
}

export function useUnreadNotifications(id: string | null | undefined) {
  const key = id?.trim() ? routes.notifications.unreadByUser(id) : null;
  const { data, ...state } = useApiQuery(key, notificationsApi.list);
  return { notifications: data, ...state };
}

export function useNotification(id: string | null | undefined) {
  const key = id?.trim() ? routes.notifications.byId(id) : null;
  const { data, ...state } = useApiQuery(key, notificationsApi.get);
  return { notification: data, ...state };
}

export function useCreateNotification() {
  const { trigger, isMutating, error, data, reset } = useApiMutation(
    routes.notifications.collection,
    notificationsApi.create,
    "notifications",
  );
  return {
    createNotification: trigger,
    isCreating: isMutating,
    error,
    reset,
    createdNotification: data,
  };
}

export function useUpdateNotification(id: string) {
  const { trigger, isMutating, error, data, reset } = useApiMutation(
    routes.notifications.byId(id),
    (input: Parameters<typeof notificationsApi.update>[1]) =>
      notificationsApi.update(id, input),
    "notifications",
  );
  return {
    updateNotification: trigger,
    isUpdating: isMutating,
    error,
    reset,
    updatedNotification: data,
  };
}

export function useDeleteNotification(id: string) {
  const { trigger, isMutating, error, reset } = useApiMutation(
    routes.notifications.byId(id),
    () => notificationsApi.remove(id),
    "notifications",
  );
  return { deleteNotification: trigger, isDeleting: isMutating, error, reset };
}

export function useMarkAllNotificationsAsRead(userId: string) {
  const { trigger, isMutating } = useApiMutation(
    routes.notifications.readAll(userId),
    () => notificationsApi.markAllAsRead(userId),
    "notifications",
  );
  return { markAllAsRead: trigger, isMarkingAllAsRead: isMutating };
}

export function useMarkNotificationAsRead(id: string) {
  const { trigger, isMutating, error, data, reset } = useApiMutation(
    routes.notifications.byId(id),
    () => notificationsApi.markAsRead(id),
    "notifications",
  );
  return {
    markAsRead: trigger,
    updatedNotification: data,
    error,
    isMarkingAsRead: isMutating,
    reset,
  };
}
