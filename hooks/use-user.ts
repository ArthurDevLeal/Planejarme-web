"use client";
import { usersApi } from "@/api/resources";
import { routes } from "@/api/routes";
import { useApiQuery, useApiMutation } from "@/hooks/use-api";
import type { Dashboard } from "@/schemas/dashboard/dashboard-schema";
import type { ChangePasswordInput } from "@/schemas/dashboard/user-schema";

export function useUser(id: string | null | undefined) {
  const key = id?.trim() ? routes.users.byId(id) : null;
  const { data, ...state } = useApiQuery(key, usersApi.get);
  return { user: data, ...state };
}

export function useUserDashboard(id: string | null | undefined, initialData?: Dashboard, semesterId?: string) {
  const key = id?.trim() ? routes.users.dashboard(id, semesterId) : null;
  const { data, ...state } = useApiQuery(key, usersApi.dashboard, initialData ? {
    fallbackData: initialData, revalidateOnMount: false,
  } : undefined);
  return { dashboard: data, ...state };
}

export function useCreateUser() {
  const { trigger, isMutating, error, data, reset } = useApiMutation(
    routes.users.collection,
    usersApi.create,
    "users",
  );
  return {
    createUser: trigger,
    isCreating: isMutating,
    error,
    reset,
    createdUser: data,
  };
}

export function useUpdateUser(id: string) {
  const { trigger, isMutating, error, data, reset } = useApiMutation(
    routes.users.byId(id),
    (input: Parameters<typeof usersApi.update>[1]) =>
      usersApi.update(id, input),
    "users",
  );
  return {
    updateUser: trigger,
    isUpdating: isMutating,
    error,
    reset,
    updatedUser: data,
  };
}

/** Exclui a própria conta (sempre "me"); a API exige a senha atual. */
export function useDeleteUser() {
  const { trigger, isMutating, error, reset } = useApiMutation(
    routes.users.me,
    (password: string) => usersApi.deleteAccount(password),
  );
  return { deleteUser: trigger, isDeleting: isMutating, error, reset };
}

export function useExportUserData() {
  const { trigger, isMutating } = useApiMutation(routes.users.export, () => usersApi.exportData());
  return { exportData: trigger, isExporting: isMutating };
}

export function useChangePassword() {
  const { trigger, isMutating, error, reset } = useApiMutation(
    routes.users.password,
    (input: ChangePasswordInput) => usersApi.changePassword(input),
    "users",
  );
  return { changePassword: trigger, isChanging: isMutating, error, reset };
}
