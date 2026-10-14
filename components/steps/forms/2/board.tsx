"use client";

import { useState } from "react";
import { DisciplineCard } from "./card";
import { DisciplineForm } from "./form";
import type { Discipline } from "./types";
import { Steps } from "../..";
import { useUserDashboard } from "@/hooks/use-user";
import { disciplinesApi, schedulesApi } from "@/api/resources";
import { routes } from "@/api/routes";
import { useSWRConfig } from "swr";
import { toast } from "@/components/ui/toast";
import { markAccountConfigured } from "@/lib/auth/account-config";
import { IconBooks, IconLoader2 } from "@tabler/icons-react";

// Mapeia índice visual [S, T, Q, Q, S, S, D] (0 a 6) para dayOfWeek do banco (1 a 6, 0)
const uiIndexToDayOfWeek = (idx: number): number => (idx === 6 ? 0 : idx + 1);
const dayOfWeekToUiIndex = (dow: number): number => (dow === 0 ? 6 : dow - 1);

export function DisciplineBoard() {
  const { dashboard, isLoading } = useUserDashboard("me");
  const { mutate } = useSWRConfig();
  const [isProcessing, setIsProcessing] = useState<string | null>(null);

  // Mapeia disciplinas do backend para o formato visual dos cards
  const disciplines: Discipline[] = (dashboard?.disciplines ?? []).map((d) => ({
    id: d.id,
    name: d.name,
    hours: `${d.workloadHours} Horas`,
    days: (d.schedules ?? []).map((s) => dayOfWeekToUiIndex(s.dayOfWeek)),
    schedules: (d.schedules ?? []).map((s) => ({
      dayOfWeek: s.dayOfWeek,
      startTime: s.startTime,
      endTime: s.endTime,
    })),
  }));

  async function addDiscipline(values: {
    name: string;
    hours: string;
    days: number[];
    schedules?: { dayOfWeek: number; startTime?: string | null; endTime?: string | null }[];
  }) {
    const hoursNum = parseInt(values.hours.replace(/\D/g, ""), 10) || 60;
    const daysToSave = values.days.map(uiIndexToDayOfWeek);
    const tempId = `temp-${crypto.randomUUID()}`;

    const previousDashboard = dashboard;

    const provisionalSchedules = values.schedules && values.schedules.length > 0
      ? values.schedules.map((s, idx) => ({
          id: `temp-sched-${idx}`,
          dayOfWeek: s.dayOfWeek,
          startTime: s.startTime ?? null,
          endTime: s.endTime ?? null,
          disciplineId: tempId,
          attended: false,
          attendanceSince: new Date().toISOString(),
          attendances: [],
        }))
      : daysToSave.map((dow, idx) => ({
          id: `temp-sched-${idx}`,
          dayOfWeek: dow,
          startTime: null,
          endTime: null,
          disciplineId: tempId,
          attended: false,
          attendanceSince: new Date().toISOString(),
          attendances: [],
        }));

    const provisionalDiscipline = {
      id: tempId,
      name: values.name.trim(),
      workloadHours: hoursNum,
      professor: null,
      classroom: null,
      gradingSystem: "ARITHMETIC",
      absences: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      evaluations: [],
      materials: [],
      schedules: provisionalSchedules,
    };

    // 1. Atualização Otimista no SWR
    await mutate(
      routes.users.dashboard("me"),
      (current: typeof dashboard) => {
        if (!current) return current;
        return {
          ...current,
          disciplines: [...(current.disciplines ?? []), provisionalDiscipline as any],
        };
      },
      false,
    );

    try {
      setIsProcessing("adding");
      await disciplinesApi.create({
        name: values.name.trim(),
        workloadHours: hoursNum,
        userId: dashboard?.user?.id || "me",
        gradingSystem: (dashboard?.user as { defaultGradingSystem?: string | null } | undefined)?.defaultGradingSystem || "ARITHMETIC",
        days: daysToSave,
        schedules: values.schedules,
      });

      markAccountConfigured();
      await mutate(routes.users.dashboard("me"));
      toast.add({
        type: "success",
        title: "Disciplina adicionada!",
        description: `${values.name} foi cadastrada com sucesso.`,
      });
    } catch {
      // Rollback se falhar
      await mutate(routes.users.dashboard("me"), previousDashboard, false);
      toast.add({
        type: "error",
        title: "Erro ao adicionar disciplina",
        description: "Não foi possível cadastrar a disciplina. A alteração foi desfeita.",
      });
    } finally {
      setIsProcessing(null);
    }
  }

  async function removeDiscipline(id: string) {
    const previousDashboard = dashboard;

    // 1. Atualização Otimista
    await mutate(
      routes.users.dashboard("me"),
      (current: typeof dashboard) => {
        if (!current) return current;
        return {
          ...current,
          disciplines: (current.disciplines ?? []).filter((d) => d.id !== id),
        };
      },
      false,
    );

    try {
      setIsProcessing(id);
      await disciplinesApi.remove(id);
      await mutate(routes.users.dashboard("me"));
      toast.add({
        type: "success",
        title: "Disciplina removida",
        description: "A disciplina foi excluída com sucesso.",
      });
    } catch {
      // Rollback se falhar
      await mutate(routes.users.dashboard("me"), previousDashboard, false);
      toast.add({
        type: "error",
        title: "Erro ao remover disciplina",
        description: "Não foi possível remover a disciplina. A alteração foi desfeita.",
      });
    } finally {
      setIsProcessing(null);
    }
  }

  async function toggleDay(disciplineId: string, uiDayIndex: number) {
    const targetDayOfWeek = uiIndexToDayOfWeek(uiDayIndex);
    const realDiscipline = dashboard?.disciplines?.find((d) => d.id === disciplineId);
    if (!realDiscipline) return;

    const existingSchedule = realDiscipline.schedules?.find(
      (s) => s.dayOfWeek === targetDayOfWeek,
    );

    const previousDashboard = dashboard;

    // 1. Atualização Otimista
    await mutate(
      routes.users.dashboard("me"),
      (current: typeof dashboard) => {
        if (!current) return current;
        return {
          ...current,
          disciplines: (current.disciplines ?? []).map((d) => {
            if (d.id !== disciplineId) return d;
            const exists = (d.schedules ?? []).some((s) => s.dayOfWeek === targetDayOfWeek);
            const nextSchedules = exists
              ? (d.schedules ?? []).filter((s) => s.dayOfWeek !== targetDayOfWeek)
              : [
                  ...(d.schedules ?? []),
                  {
                    id: `temp-sched-${disciplineId}-${targetDayOfWeek}`,
                    dayOfWeek: targetDayOfWeek,
                    startTime: "08:00",
                    endTime: "10:00",
                    disciplineId,
                    attended: false,
                    attendanceSince: new Date().toISOString(),
                    attendances: [],
                  },
                ];
            return { ...d, schedules: nextSchedules };
          }),
        };
      },
      false,
    );

    try {
      setIsProcessing(`${disciplineId}-${uiDayIndex}`);
      if (existingSchedule) {
        await schedulesApi.remove(existingSchedule.id);
      } else {
        await schedulesApi.create({
          disciplineId,
          dayOfWeek: targetDayOfWeek,
          startTime: "08:00",
          endTime: "10:00",
        });
      }
      await mutate(routes.users.dashboard("me"));
      toast.add({
        type: "success",
        title: "Horário atualizado!",
        description: existingSchedule ? "Dia removido da disciplina." : "Dia adicionado à disciplina.",
      });
    } catch {
      // Rollback se falhar
      await mutate(routes.users.dashboard("me"), previousDashboard, false);
      toast.add({
        type: "error",
        title: "Erro ao atualizar horário",
        description: "Não foi possível alterar o dia da aula. A alteração foi desfeita.",
      });
    } finally {
      setIsProcessing(null);
    }
  }

  return (
    <section className="flex w-full flex-col gap-5 max-w-200" aria-label="Cadastro de disciplinas">
      <DisciplineForm onAdd={addDiscipline} isSaving={isProcessing === "adding"} />

      {isLoading ? (
        <div className="flex h-36 items-center justify-center rounded-xl border border-dashed border-border/50">
          <IconLoader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      ) : disciplines.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/60 p-8 text-center bg-card/40">
          <IconBooks className="size-10 text-muted-foreground/50 mb-2" />
          <h3 className="text-sm font-semibold text-foreground">Nenhuma disciplina cadastrada ainda</h3>
          <p className="text-xs text-muted-foreground max-w-sm mt-1">
            Digite o nome da matéria, a carga horária e os dias das aulas no formulário acima para adicionar suas disciplinas do semestre.
          </p>
        </div>
      ) : (
        <div className="grid w-full grid-cols-1 gap-5 sm:grid-cols-2">
          {disciplines.map((discipline) => (
            <DisciplineCard
              key={discipline.id}
              discipline={discipline}
              onRemove={removeDiscipline}
              onToggleDay={toggleDay}
            />
          ))}
        </div>
      )}

      <Steps.Footer />
    </section>
  );
}
