"use client";

import { apiClient } from "@/api/client";
import { invalidateResource } from "@/api/invalidate";
import { routes } from "@/api/routes";
import {
  createTaskSchema,
  taskSchema,
  updateTaskSchema,
  type CreateTaskInput,
  type UpdateTaskInput,
} from "@/schemas/dashboard/task-schema";
import useSWR from "swr";
import useSWRMutation from "swr/mutation";
import * as v from "valibot";

const listSchema = v.array(taskSchema);
function useTaskList(path: string | null) {
  const { data, error, isLoading, isValidating, mutate } = useSWR(path, (key: string) =>
    apiClient(key).then((value) => v.parse(listSchema, value)),
  );
  return { tasks: data, error, isLoading, isValidating, refetch: mutate };
}
export function useTasks(userId: string | undefined) {
  return useTaskList(userId ? routes.tasks.byUser(userId) : null);
}
export function usePendingTasks(userId: string | undefined) {
  return useTaskList(userId ? routes.tasks.pendingByUser(userId) : null);
}
export function useTask(taskId: string | undefined) {
  const key = taskId ? routes.tasks.byId(taskId) : null;
  const { data, error, isLoading, mutate } = useSWR(key, (path: string) =>
    apiClient(path).then((value) => v.parse(taskSchema, value)),
  );
  return { task: data, error, isLoading, refetch: mutate };
}
export function useCreateTask() {
  const { trigger, isMutating, error, data } = useSWRMutation(
    routes.tasks.collection,
    async (path: string, { arg }: { arg: CreateTaskInput }) => {
      const value = await apiClient(path, {
        method: "POST",
        body: JSON.stringify(v.parse(createTaskSchema, arg)),
      });
      return v.parse(taskSchema, value);
    },
    { onSuccess: () => invalidateResource("/tasks") },
  );
  return { createTask: trigger, createdTask: data, error, isCreating: isMutating };
}
export function useUpdateTask(taskId: string) {
  const { trigger, isMutating, error, data } = useSWRMutation(
    routes.tasks.byId(taskId),
    async (path: string, { arg }: { arg: UpdateTaskInput }) => {
      const value = await apiClient(path, {
        method: "PUT",
        body: JSON.stringify(v.parse(updateTaskSchema, arg)),
      });
      return v.parse(taskSchema, value);
    },
    { onSuccess: () => invalidateResource("/tasks") },
  );
  return { updateTask: trigger, updatedTask: data, error, isUpdating: isMutating };
}
export function useCompleteTask(taskId: string) {
  const { trigger, isMutating, error, data } = useSWRMutation(
    routes.tasks.complete(taskId),
    (path: string) => apiClient(path, { method: "PATCH" }).then((value) => v.parse(taskSchema, value)),
    { onSuccess: () => invalidateResource("/tasks") },
  );
  return { completeTask: trigger, completedTask: data, error, isCompleting: isMutating };
}
export function useDeleteTask(taskId: string) {
  const { trigger, isMutating, error } = useSWRMutation(
    routes.tasks.byId(taskId),
    (path: string) => apiClient<null>(path, { method: "DELETE" }),
    { onSuccess: () => invalidateResource("/tasks") },
  );
  return { deleteTask: trigger, error, isDeleting: isMutating };
}
