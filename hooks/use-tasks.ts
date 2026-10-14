"use client";
import { tasksApi } from "@/api/resources";
import { routes } from "@/api/routes";
import { useApiQuery, useApiMutation } from "@/hooks/use-api";

export function useSetTaskCompletion() {
  const { trigger } = useApiMutation(
    routes.tasks.collection,
    ({ id, completed }: { id: string; completed: boolean }) =>
      completed ? tasksApi.complete(id) : tasksApi.update(id, { status: "PENDING" }),
    "tasks",
  );
  return { setTaskCompletion: trigger };
}

export function useTasks(id: string | null | undefined) {
  const key = id?.trim() ? routes.tasks.byUser(id) : null;
  const { data, ...state } = useApiQuery(key, tasksApi.list);
  return { tasks: data, ...state };
}

export function usePendingTasks(id: string | null | undefined) {
  const key = id?.trim() ? routes.tasks.pendingByUser(id) : null;
  const { data, ...state } = useApiQuery(key, tasksApi.list);
  return { tasks: data, ...state };
}

export function useTask(id: string | null | undefined) {
  const key = id?.trim() ? routes.tasks.byId(id) : null;
  const { data, ...state } = useApiQuery(key, tasksApi.get);
  return { task: data, ...state };
}

export function useCreateTask() {
  const { trigger, isMutating, error, data, reset } = useApiMutation(
    routes.tasks.collection,
    tasksApi.create,
    "tasks",
  );
  return {
    createTask: trigger,
    isCreating: isMutating,
    error,
    reset,
    createdTask: data,
  };
}

export function useUpdateTask(id: string) {
  const { trigger, isMutating, error, data, reset } = useApiMutation(
    routes.tasks.byId(id),
    (input: Parameters<typeof tasksApi.update>[1]) =>
      tasksApi.update(id, input),
    "tasks",
  );
  return {
    updateTask: trigger,
    isUpdating: isMutating,
    error,
    reset,
    updatedTask: data,
  };
}

export function useDeleteTask(id: string) {
  const { trigger, isMutating, error, reset } = useApiMutation(
    routes.tasks.byId(id),
    () => tasksApi.remove(id),
    "tasks",
  );
  return { deleteTask: trigger, isDeleting: isMutating, error, reset };
}

export function useCompleteTask(id: string) {
  const { trigger, isMutating, error, data, reset } = useApiMutation(
    routes.tasks.byId(id),
    () => tasksApi.complete(id),
    "tasks",
  );
  return {
    completeTask: trigger,
    completedTask: data,
    error,
    isCompleting: isMutating,
    reset,
  };
}
