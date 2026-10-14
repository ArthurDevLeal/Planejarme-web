"use client";
import { schedulesApi } from "@/api/resources";
import { routes } from "@/api/routes";
import { useApiQuery, useApiMutation } from "@/hooks/use-api";

export function useSetAttendance() {
  const { trigger, isMutating } = useApiMutation(
    routes.schedules.collection,
    ({ id, attended }: { id: string; attended: boolean }) => schedulesApi.setAttendance(id, attended),
    "schedules",
  );
  return { setAttendance: trigger, isSaving: isMutating };
}

export function useSetHistoricalAttendance() {
  const { trigger, isMutating } = useApiMutation(
    routes.schedules.collection,
    ({ id, date, attended }: { id: string; date: string; attended: boolean }) => schedulesApi.setAttendanceOn(id, date, attended),
    "schedules",
  );
  return { setHistoricalAttendance: trigger, isSaving: isMutating };
}

export function useSchedulesByUser(id: string | null | undefined) {
  const key = id?.trim() ? routes.schedules.byUser(id) : null;
  const { data, ...state } = useApiQuery(key, schedulesApi.list);
  return { schedules: data, ...state };
}

export function useSchedulesByDiscipline(id: string | null | undefined) {
  const key = id?.trim() ? routes.schedules.byDiscipline(id) : null;
  const { data, ...state } = useApiQuery(key, schedulesApi.list);
  return { schedules: data, ...state };
}

export function useSchedule(id: string | null | undefined) {
  const key = id?.trim() ? routes.schedules.byId(id) : null;
  const { data, ...state } = useApiQuery(key, schedulesApi.get);
  return { schedule: data, ...state };
}

export function useCreateSchedule() {
  const { trigger, isMutating, error, data, reset } = useApiMutation(
    routes.schedules.collection,
    schedulesApi.create,
    "schedules",
  );
  return {
    createSchedule: trigger,
    isCreating: isMutating,
    error,
    reset,
    createdSchedule: data,
  };
}

export function useUpdateSchedule(id: string) {
  const { trigger, isMutating, error, data, reset } = useApiMutation(
    routes.schedules.byId(id),
    (input: Parameters<typeof schedulesApi.update>[1]) =>
      schedulesApi.update(id, input),
    "schedules",
  );
  return {
    updateSchedule: trigger,
    isUpdating: isMutating,
    error,
    reset,
    updatedSchedule: data,
  };
}

export function useDeleteSchedule(id: string) {
  const { trigger, isMutating, error, reset } = useApiMutation(
    routes.schedules.byId(id),
    () => schedulesApi.remove(id),
    "schedules",
  );
  return { deleteSchedule: trigger, isDeleting: isMutating, error, reset };
}
