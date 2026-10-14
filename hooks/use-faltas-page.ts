"use client";

import { useEffect, useMemo, useOptimistic, useRef, useState, startTransition } from "react";
import { useRouter } from "next/navigation";
import { disciplinesApi } from "@/api/resources";
import { useUserDashboard } from "@/hooks/use-user";
import { useSetHistoricalAttendance } from "@/hooks/use-schedules";
import { toast } from "@/components/ui/toast";
import { ApiException } from "@/types/api";
import {
  calculateAbsenceLimit,
  calculateAbsenceRisk,
  calculateFaltasSummary,
} from "@/lib/absence-rules";
import type { Dashboard } from "@/schemas/dashboard/dashboard-schema";
import type { Discipline } from "@/schemas/dashboard/discipline-schema";
import type { AbsenceFormValues } from "@/schemas/dashboard/forms/absence-form-schema";

const EMPTY: Dashboard = {
  user: {
    id: "",
    name: "",
    email: "",
    phone: null,
    course: null,
    institution: null,
    passingScore: 7,
    maxAbsencePct: 25,
  },
  disciplines: [],
  tasks: [],
  inboxItems: [],
  notifications: [],
  summary: {
    disciplineCount: 0,
    totalWorkloadHours: 0,
    totalAbsences: 0,
    scheduleCount: 0,
    materialCount: 0,
    evaluationCount: 0,
    pendingTaskCount: 0,
    unreadNotificationCount: 0,
  },
};

const DAY_NAMES = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

function scheduleLabel(discipline: Discipline): string {
  const values = (discipline.schedules ?? []).map(
    (schedule) =>
      `${DAY_NAMES[schedule.dayOfWeek]} ${schedule.startTime ?? "00:00"}${
        schedule.endTime ? `–${schedule.endTime}` : ""
      }`,
  );
  return values.length ? values.join(" • ") : "Horário não informado";
}

export interface FaltasPageInitialData {
  initialData?: Dashboard;
  initialError?: string;
  initialDate: string;
}

type FaltasOptimisticAction =
  | { type: "increment"; disciplineId: string }
  | { type: "decrement"; disciplineId: string };

export function useFaltasPage({
  initialData,
  initialError,
  initialDate,
}: FaltasPageInitialData) {
  const router = useRouter();
  const { dashboard, error, refetch, isLoading } = useUserDashboard(
    initialData?.user.id ?? "me",
    initialData,
  );
  const base = dashboard ?? initialData ?? EMPTY;

  const [optimistic, setOptimistic] = useOptimistic(
    base,
    (state: Dashboard, action: FaltasOptimisticAction) => {
      if (action.type === "increment") {
        return {
          ...state,
          disciplines: state.disciplines.map((d) =>
            d.id === action.disciplineId
              ? { ...d, absences: Math.min(d.workloadHours, d.absences + 1) }
              : d,
          ),
        };
      }
      if (action.type === "decrement") {
        return {
          ...state,
          disciplines: state.disciplines.map((d) =>
            d.id === action.disciplineId
              ? { ...d, absences: Math.max(0, d.absences - 1) }
              : d,
          ),
        };
      }
      return state;
    },
  );

  const pending = useRef(new Set<string>());
  const [pendingKeys, setPendingKeys] = useState(new Set<string>());
  const { setHistoricalAttendance } = useSetHistoricalAttendance();

  const today = optimistic.today ?? initialDate;

  useEffect(() => {
    if (error?.status === 401) router.replace("/auth/session-expired");
  }, [error, router]);

  const maxAbsencePct = optimistic.user.maxAbsencePct ?? 25;

  const summaryCounts = useMemo(() => {
    return calculateFaltasSummary(optimistic.disciplines, maxAbsencePct);
  }, [optimistic.disciplines, maxAbsencePct]);

  const disciplineOptions = useMemo(() => {
    return optimistic.disciplines.map((item) => ({
      id: item.id,
      name: item.name,
    }));
  }, [optimistic.disciplines]);

  function getManualAbsences(discipline: Discipline): number {
    if (discipline.manualAbsences !== undefined) {
      return discipline.manualAbsences;
    }
    const scheduleCount = discipline.scheduleAbsences ?? 0;
    return Math.max(0, discipline.absences - scheduleCount);
  }

  async function registerAbsence(disciplineId: string, requestedDate?: string): Promise<boolean> {
    const discipline = optimistic.disciplines.find((d) => d.id === disciplineId);
    if (!discipline) {
      toast.add({ type: "error", title: "Disciplina não encontrada" });
      return false;
    }

    // RN04 — Trava de Carga Horária Excedida
    if (discipline.absences >= discipline.workloadHours) {
      toast.add({
        type: "error",
        title: "Limite de carga horária atingido",
        description: "O número de faltas não pode ultrapassar a carga horária total da disciplina.",
      });
      return false;
    }

    const targetDate = requestedDate ?? today;
    if (targetDate > today) {
      toast.add({
        type: "error",
        title: "Data inválida",
        description: "Não é possível registrar falta para uma data futura.",
      });
      return false;
    }

    const key = `register:${disciplineId}:${targetDate}`;
    if (pending.current.has(key)) return false;
    pending.current.add(key);
    setPendingKeys(new Set(pending.current));

    return new Promise<boolean>((resolve) => {
      startTransition(async () => {
        setOptimistic({ type: "increment", disciplineId });
        try {
          const targetDayOfWeek = new Date(`${targetDate}T12:00:00Z`).getUTCDay();
          const schedule = discipline.schedules?.find((s) => s.dayOfWeek === targetDayOfWeek);

          let registeredViaSchedule = false;
          if (schedule) {
            const schedStart = schedule.attendanceSince?.slice(0, 10) ?? targetDate;
            const start = new Date(`${schedStart}T00:00:00Z`);
            const end = new Date(start);
            end.setUTCDate(end.getUTCDate() + 15 * 7 - 1);
            const d = new Date(`${targetDate}T00:00:00Z`);

            if (d >= start && d <= end) {
              const existing = schedule.attendances?.find(
                (a) => a.date.slice(0, 10) === targetDate
              );
              if (existing && !existing.attended) {
                // RN03 — Idempotente: se já está registrada a falta neste horário, não duplica
                toast.add({
                  type: "info",
                  title: "Falta já registrada",
                  description: "Esta aula já está marcada como falta.",
                });
                resolve(true);
                return;
              }

              await setHistoricalAttendance({
                id: schedule.id,
                date: targetDate,
                attended: false,
              });
              registeredViaSchedule = true;
            }
          }

          if (!registeredViaSchedule) {
            // Se não houver horário vinculado a esse dia dentro do semestre,
            // incrementa o contador manual da disciplina sem duplicar faltas de horários.
            const currentManual = getManualAbsences(discipline);
            await disciplinesApi.update(disciplineId, {
              absences: currentManual + 1,
            });
          }

          await refetch();
          toast.add({
            type: "success",
            title: "Falta registrada!",
            description: "A frequência da disciplina foi atualizada.",
          });
          resolve(true);
        } catch (failure) {
          toast.add({
            type: "error",
            title: "Não foi possível registrar a falta",
            description:
              failure instanceof ApiException ? failure.message : "A alteração foi desfeita.",
          });
          if (failure instanceof ApiException && failure.status === 401) {
            router.replace("/auth/session-expired");
          }
          resolve(false);
        } finally {
          pending.current.delete(key);
          setPendingKeys(new Set(pending.current));
        }
      });
    });
  }

  async function undoAbsence(disciplineId: string): Promise<boolean> {
    const discipline = optimistic.disciplines.find((d) => d.id === disciplineId);
    if (!discipline) {
      toast.add({ type: "error", title: "Disciplina não encontrada" });
      return false;
    }

    if (discipline.absences <= 0) {
      toast.add({
        type: "error",
        title: "Nenhuma falta para desfazer",
        description: "Esta disciplina não possui faltas registradas.",
      });
      return false;
    }

    const key = `undo:${disciplineId}`;
    if (pending.current.has(key)) return false;
    pending.current.add(key);
    setPendingKeys(new Set(pending.current));

    return new Promise<boolean>((resolve) => {
      startTransition(async () => {
        setOptimistic({ type: "decrement", disciplineId });
        try {
          // 1. Procura primeiro se há alguma falta explícita (attended = false) registrada em horários
          const explicitAbsences: { scheduleId: string; date: string }[] = [];
          for (const schedule of discipline.schedules ?? []) {
            for (const attendance of schedule.attendances ?? []) {
              if (!attendance.attended) {
                explicitAbsences.push({
                  scheduleId: schedule.id,
                  date: attendance.date.slice(0, 10),
                });
              }
            }
          }
          explicitAbsences.sort((a, b) => b.date.localeCompare(a.date));

          if (explicitAbsences.length > 0) {
            const latest = explicitAbsences[0];
            await setHistoricalAttendance({
              id: latest.scheduleId,
              date: latest.date,
              attended: true,
            });
          } else {
            // 2. Se não houver falta explícita em schedules, verifica faltas manuais
            const currentManual = getManualAbsences(discipline);
            if (currentManual > 0) {
              await disciplinesApi.update(disciplineId, {
                absences: Math.max(0, currentManual - 1),
              });
            } else {
              // 3. Se manual é 0, mas há aulas passadas que contaram como falta no cronograma,
              // marca a mais recente como attended: true
              let revertedSchedule = false;
              const unvisitedClasses: { scheduleId: string; date: string }[] = [];

              for (const schedule of discipline.schedules ?? []) {
                const schedStart = schedule.attendanceSince?.slice(0, 10) ?? today;
                const day = new Date(`${schedStart}T12:00:00Z`);
                const end = new Date(`${schedStart}T12:00:00Z`);
                end.setUTCDate(end.getUTCDate() + 15 * 7 - 1);
                const limitDate = new Date(`${today}T12:00:00Z`);

                while (day <= end && day <= limitDate) {
                  if (day.getUTCDay() === schedule.dayOfWeek) {
                    const dateStr = day.toISOString().slice(0, 10);
                    const hasAttendance = schedule.attendances?.some(
                      (a) => a.date.slice(0, 10) === dateStr && a.attended
                    );
                    if (!hasAttendance) {
                      unvisitedClasses.push({ scheduleId: schedule.id, date: dateStr });
                    }
                  }
                  day.setUTCDate(day.getUTCDate() + 1);
                }
              }

              unvisitedClasses.sort((a, b) => b.date.localeCompare(a.date));
              if (unvisitedClasses.length > 0) {
                const latest = unvisitedClasses[0];
                await setHistoricalAttendance({
                  id: latest.scheduleId,
                  date: latest.date,
                  attended: true,
                });
                revertedSchedule = true;
              }

              if (!revertedSchedule) {
                await disciplinesApi.update(disciplineId, {
                  absences: Math.max(0, currentManual - 1),
                });
              }
            }
          }

          await refetch();
          toast.add({
            type: "success",
            title: "Falta desfeita!",
            description: "A contagem de faltas foi atualizada.",
          });
          resolve(true);
        } catch (failure) {
          toast.add({
            type: "error",
            title: "Não foi possível desfazer a falta",
            description:
              failure instanceof ApiException ? failure.message : "A alteração foi desfeita.",
          });
          if (failure instanceof ApiException && failure.status === 401) {
            router.replace("/auth/session-expired");
          }
          resolve(false);
        } finally {
          pending.current.delete(key);
          setPendingKeys(new Set(pending.current));
        }
      });
    });
  }

  async function createAbsence(values: AbsenceFormValues): Promise<boolean> {
    return registerAbsence(values.disciplineId, values.date);
  }

  const recordIntegration = {
    isSaving: pendingKeys.size > 0,
    createTask: async () => false,
    createEvaluation: async () => false,
    createDiscipline: async () => false,
    createAbsence,
  };

  const cards = optimistic.disciplines.map((discipline) => {
    const limit = calculateAbsenceLimit(discipline.workloadHours, maxAbsencePct);
    const risk = calculateAbsenceRisk(discipline.absences, limit);
    const progress =
      limit > 0
        ? Math.min(100, (discipline.absences / limit) * 100)
        : discipline.absences > 0
          ? 100
          : 0;

    return {
      discipline,
      name: discipline.name,
      teacher: discipline.professor ?? "Professor não informado",
      room: discipline.classroom ?? "Sala não informada",
      schedule: scheduleLabel(discipline),
      absences: discipline.absences,
      absenceLimit: limit,
      totalHours: discipline.workloadHours,
      maxAbsencePct,
      absenceProgress: progress,
      riskStatus: risk.status,
      onUndo: () => undoAbsence(discipline.id),
      onRegister: () => registerAbsence(discipline.id),
      isUndoing: pendingKeys.has(`undo:${discipline.id}`),
      isRegistering: pendingKeys.has(`register:${discipline.id}:${today}`),
    };
  });

  return {
    cards,
    disciplines: optimistic.disciplines,
    disciplineOptions,
    summaryCounts,
    recordIntegration,
    undoAbsence,
    registerAbsence,
    error: error?.message ?? initialError ?? null,
    loading: !base.user.id && isLoading,
    pendingKeys,
  };
}
