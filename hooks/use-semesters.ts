"use client";

import { semestersApi } from "@/api/resources";
import { routes } from "@/api/routes";
import { useApiMutation } from "@/hooks/use-api";
import type { CopyDisciplinesInput } from "@/schemas/dashboard/semester-schema";

export interface CreateSemesterRequest {
  name: string;
  startDate: string;
  endDate: string;
  isCurrent?: boolean;
  userId: string;
}

export function useCreateSemester() {
  const { trigger, isMutating, error, data, reset } = useApiMutation(
    routes.semesters.collection,
    (input: CreateSemesterRequest) => semestersApi.createFor(input),
    "semesters",
  );
  return { createSemester: trigger, isCreating: isMutating, error, reset, created: data };
}

export function useSetCurrentSemester() {
  const { trigger, isMutating, error, reset, data } = useApiMutation(
    "semesters/current",
    (semesterId: string) => semestersApi.setCurrent(semesterId),
    "semesters",
  );
  return { setCurrentSemester: trigger, isSwitching: isMutating, error, reset, semester: data };
}

export function useCopyDisciplines() {
  const { trigger, isMutating, error, reset, data } = useApiMutation(
    "semesters/copy",
    (input: { sourceSemesterId: string } & CopyDisciplinesInput) =>
      semestersApi.copy(input.sourceSemesterId, {
        targetSemesterId: input.targetSemesterId,
        disciplineIds: input.disciplineIds,
        copySchedules: input.copySchedules,
      }),
    "semesters",
  );
  return { copyDisciplines: trigger, isCopying: isMutating, error, reset, result: data };
}
