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
  }));

  async function addDiscipline(values: { name: string; hours: string }) {
    const hoursNum = parseInt(values.hours.replace(/\D/g, ""), 10) || 60;
    try {
      setIsProcessing("adding");
      await disciplinesApi.create({
        name: values.name.trim(),
        workloadHours: hoursNum,
        userId: dashboard?.user?.id || "me",
        gradingSystem: (dashboard?.user as { defaultGradingSystem?: string | null } | undefined)?.defaultGradingSystem || "ARITHMETIC",
        days: [1, 3], // Padrão inicial: Segunda e Quarta
      });

      markAccountConfigured();
      await mutate(routes.users.dashboard("me"));
      toast.add({
        type: "success",
        title: "Disciplina adicionada!",
        description: `${values.name} foi cadastrada com sucesso.`,
      });
    } catch {
      toast.add({
        type: "error",
        title: "Erro ao adicionar",
        description: "Não foi possível cadastrar a disciplina. Tente novamente.",
      });
    } finally {
      setIsProcessing(null);
    }
  }

  async function removeDiscipline(id: string) {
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
      toast.add({
        type: "error",
        title: "Erro ao remover",
        description: "Não foi possível remover a disciplina.",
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
    } catch {
      toast.add({
        type: "error",
        title: "Erro ao atualizar horário",
        description: "Não foi possível alterar o dia da aula.",
      });
    } finally {
      setIsProcessing(null);
    }
  }

  return (
    <section className="flex w-full flex-col gap-5 max-w-200" aria-label="Cadastro de disciplinas">
      <DisciplineForm onAdd={addDiscipline} />

      {isLoading ? (
        <div className="flex h-36 items-center justify-center rounded-xl border border-dashed border-border/50">
          <IconLoader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      ) : disciplines.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/60 p-8 text-center bg-card/40">
          <IconBooks className="size-10 text-muted-foreground/50 mb-2" />
          <h3 className="text-sm font-semibold text-foreground">Nenhuma disciplina cadastrada ainda</h3>
          <p className="text-xs text-muted-foreground max-w-sm mt-1">
            Digite o nome da matéria e a carga horária no formulário acima para adicionar suas disciplinas do semestre.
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
