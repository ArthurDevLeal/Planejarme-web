"use client";
import { usersApi } from "@/api/resources";
import { routes } from "@/api/routes";
import { useApiQuery } from "@/hooks/use-api";
import { useUserContext } from "@/hooks/use-user";
import type { Dashboard } from "@/schemas/dashboard/dashboard-schema";
import type { Discipline } from "@/schemas/dashboard/discipline-schema";
import type { Task } from "@/schemas/dashboard/task-schema";
import { useCallback, useEffect, useMemo, useRef } from "react";

type DisciplineInclude = "schedules" | "attendances" | "evaluations";
const NO_TASKS: Task[] = [];
const NOTHING: DisciplineInclude[] = [];
// Sem isto, trocar de semestre esvazia a tela até a resposta chegar.
const KEEP_DATA = { keepPreviousData: true };

/** Cada tela pede só o que usa; as buscas ficam em cache e são reaproveitadas entre telas. */
export function useUserDashboard({ include = NOTHING, tasks: withTasks = false, semesterId }: {
  include?: DisciplineInclude[];
  tasks?: boolean;
  semesterId?: string;
} = {}) {
  const context = useUserContext();
  const semester = semesterId ?? context.context?.currentSemesterId;
  const disciplines = useApiQuery(semester ? routes.users.disciplines(semester, include) : null, usersApi.disciplines, KEEP_DATA);
  const tasks = useApiQuery(withTasks && semester ? routes.users.tasks(semester) : null, usersApi.tasks, KEEP_DATA);
  const { refetch: refetchContext } = context;
  const { refetch: refetchDisciplines } = disciplines;
  const { refetch: refetchTasks } = tasks;

  const dashboard = useMemo<Dashboard | undefined>(() => {
    if (!context.context || !disciplines.data || (withTasks && !tasks.data)) return undefined;
    return { ...context.context, disciplines: disciplines.data, tasks: tasks.data ?? NO_TASKS };
  }, [context.context, disciplines.data, tasks.data, withTasks]);

  const latest = useRef(dashboard);
  useEffect(() => { latest.current = dashboard; }, [dashboard]);

  const refetch = useCallback(async (update?: (current?: Dashboard) => Dashboard, options?: { revalidate?: boolean }) => {
    if (!update) {
      await Promise.all([refetchContext(), refetchDisciplines(), refetchTasks()]);
      return;
    }
    const next = update(latest.current);
    await Promise.all([
      refetchDisciplines(next.disciplines as Discipline[], options),
      refetchTasks(next.tasks, options),
    ]);
  }, [refetchContext, refetchDisciplines, refetchTasks]);

  const error = context.error ?? disciplines.error ?? tasks.error;
  return { dashboard, error, isLoading: !dashboard && !error, refetch };
}
