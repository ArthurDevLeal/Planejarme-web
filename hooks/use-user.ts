"use client";

import { apiClient } from "@/api/client";
import { invalidateUsersList } from "@/api/invalidate";
import { routes } from "@/api/routes";
import { dashboardSchema } from "@/schemas/dashboard/dashboard-schema";
import {
  createUserSchema,
  updateUserSchema,
  userSchema,
  type CreateUserInput,
  type UpdateUserInput,
} from "@/schemas/dashboard/user-schema";
import useSWR from "swr";
import useSWRMutation from "swr/mutation";
import * as v from "valibot";

export function useUser(userId: string | undefined) {
  const key = userId ? routes.users.byId(userId) : null;
  const { data, error, isLoading, mutate } = useSWR(key, (path: string) =>
    apiClient(path).then((value) => v.parse(userSchema, value)),
  );

  return { user: data, isLoading, error, refetch: mutate };
}

export function useUserDashboard(userId: string | undefined) {
  const key = userId ? routes.users.dashboard(userId) : null;
  const { data, error, isLoading, isValidating, mutate } = useSWR(key, (path: string) =>
    apiClient(path).then((value) => v.parse(dashboardSchema, value)),
  );

  return { dashboard: data, error, isLoading, isValidating, refetch: mutate };
}

export function useCreateUser() {
  const { trigger, isMutating, error, data } = useSWRMutation(
    routes.users.collection,
    async (path: string, { arg }: { arg: CreateUserInput }) => {
      const payload = v.parse(createUserSchema, arg);
      const value = await apiClient(path, { method: "POST", body: JSON.stringify(payload) });
      return v.parse(userSchema, value);
    },
    { onSuccess: () => invalidateUsersList() },
  );

  return { createUser: trigger, isCreating: isMutating, error, createdUser: data };
}

export function useUpdateUser(userId: string) {
  const { trigger, isMutating, error, data } = useSWRMutation(
    routes.users.byId(userId),
    async (path: string, { arg }: { arg: UpdateUserInput }) => {
      const payload = v.parse(updateUserSchema, arg);
      const value = await apiClient(path, { method: "PUT", body: JSON.stringify(payload) });
      return v.parse(userSchema, value);
    },
    { onSuccess: () => invalidateUsersList() },
  );

  return { updateUser: trigger, isUpdating: isMutating, error, updatedUser: data };
}

export function useDeleteUser(userId: string) {
  const { trigger, isMutating, error } = useSWRMutation(
    routes.users.byId(userId),
    (path: string) => apiClient<null>(path, { method: "DELETE" }),
    { onSuccess: () => invalidateUsersList() },
  );

  return { deleteUser: trigger, isDeleting: isMutating, error };
}
