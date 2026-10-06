"use client";

import { apiClient } from "@/api/client";
import { invalidateResource } from "@/api/invalidate";
import { routes } from "@/api/routes";
import {
  createScheduleSchema,
  scheduleSchema,
  updateScheduleSchema,
  type CreateScheduleInput,
  type UpdateScheduleInput,
} from "@/schemas/dashboard/schedule-schema";
import useSWR from "swr";
import useSWRMutation from "swr/mutation";
import * as v from "valibot";

const listSchema = v.array(scheduleSchema);
function useScheduleList(path: string | null) {
  const { data, error, isLoading, isValidating, mutate } = useSWR(path, (key: string) =>
    apiClient(key).then((value) => v.parse(listSchema, value)),
  );
  return { schedules: data, error, isLoading, isValidating, refetch: mutate };
}
export function useSchedulesByUser(userId: string | undefined) {
  return useScheduleList(userId ? routes.schedules.byUser(userId) : null);
}
export function useSchedulesByDiscipline(disciplineId: string | undefined) {
  return useScheduleList(disciplineId ? routes.schedules.byDiscipline(disciplineId) : null);
}
export function useSchedule(scheduleId: string | undefined) {
  const key = scheduleId ? routes.schedules.byId(scheduleId) : null;
  const { data, error, isLoading, mutate } = useSWR(key, (path: string) =>
    apiClient(path).then((value) => v.parse(scheduleSchema, value)),
  );
  return { schedule: data, error, isLoading, refetch: mutate };
}
export function useCreateSchedule() {
  const { trigger, isMutating, error, data } = useSWRMutation(
    routes.schedules.collection,
    async (path: string, { arg }: { arg: CreateScheduleInput }) => {
      const value = await apiClient(path, {
        method: "POST",
        body: JSON.stringify(v.parse(createScheduleSchema, arg)),
      });
      return v.parse(scheduleSchema, value);
    },
    { onSuccess: () => invalidateResource("/schedules") },
  );
  return { createSchedule: trigger, createdSchedule: data, error, isCreating: isMutating };
}
export function useUpdateSchedule(scheduleId: string) {
  const { trigger, isMutating, error, data } = useSWRMutation(
    routes.schedules.byId(scheduleId),
    async (path: string, { arg }: { arg: UpdateScheduleInput }) => {
      const value = await apiClient(path, {
        method: "PUT",
        body: JSON.stringify(v.parse(updateScheduleSchema, arg)),
      });
      return v.parse(scheduleSchema, value);
    },
    { onSuccess: () => invalidateResource("/schedules") },
  );
  return { updateSchedule: trigger, updatedSchedule: data, error, isUpdating: isMutating };
}
export function useDeleteSchedule(scheduleId: string) {
  const { trigger, isMutating, error } = useSWRMutation(
    routes.schedules.byId(scheduleId),
    (path: string) => apiClient<null>(path, { method: "DELETE" }),
    { onSuccess: () => invalidateResource("/schedules") },
  );
  return { deleteSchedule: trigger, error, isDeleting: isMutating };
}
