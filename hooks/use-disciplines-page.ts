"use client";

import { academicDate } from "@/lib/academic-date";
import { useEffect, useMemo, useOptimistic, useRef, useState, startTransition } from "react";
import { useRouter } from "next/navigation";
import { useUserDashboard } from "@/hooks/use-user-dashboard";
import { useCreateDiscipline } from "@/hooks/use-disciplines";
import { useSetHistoricalAttendance } from "@/hooks/use-schedules";
import { toast } from "@/components/ui/toast";
import { ApiException } from "@/types/api";
import { upgradeAction } from "@/lib/api-errors";
import { disciplineTone } from "@/lib/discipline-appearance";
import { disciplineAverage } from "@/hooks/today-dashboard-data";
import { calculateAbsenceLimit, calculateAbsenceRisk } from "@/lib/absence-rules";
import { severity } from "@/lib/verdict";
import type { Dashboard } from "@/schemas/dashboard/dashboard-schema";
import type { Discipline } from "@/schemas/dashboard/discipline-schema";
import type { DisciplineFormValues } from "@/schemas/dashboard/forms/discipline-form-schema";

const EMPTY: Dashboard = {
  user: { id: "", name: "", email: "", phone: null, course: null, institution: null, passingScore: 7, maxAbsencePct: 25 },
  disciplines: [], tasks: [],
};
const DAY = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

function scheduleLabel(discipline: Discipline) {
  const values = (discipline.schedules ?? []).map((schedule) => `${DAY[schedule.dayOfWeek]} ${schedule.startTime ?? "00:00"}${schedule.endTime ? `–${schedule.endTime}` : ""}`);
  return values.length ? values.join(" • ") : "Horário não informado";
}

/** `semesterId` abre uma disciplina de outro semestre (página de detalhe); sem ele vale o semestre atual. */
export function useDisciplinesPage(semesterId?: string) {
  const router = useRouter();
  const { dashboard, error, refetch, isLoading } = useUserDashboard({ include: ["schedules", "attendances", "evaluations"], tasks: true, semesterId });
  const base = dashboard ?? EMPTY;
  const [optimistic, setOptimistic] = useOptimistic(base, (state: Dashboard, action: { type: "add" | "attendance"; discipline?: Discipline; id?: string; date?: string; attended?: boolean }) => {
    if (action.type === "add" && action.discipline) return { ...state, disciplines: [...state.disciplines, action.discipline].sort((a, b) => a.name.localeCompare(b.name, "pt-BR")) };
    if (action.type === "attendance" && action.id && action.date !== undefined) return { ...state, disciplines: state.disciplines.map((discipline) => ({
      ...discipline,
      schedules: discipline.schedules?.map((schedule) => schedule.id !== action.id ? schedule : {
        ...schedule,
        attendances: [...(schedule.attendances ?? []).filter((item) => item.date !== action.date), { id: `optimistic-${action.id}-${action.date}`, scheduleId: schedule.id, date: action.date!, attended: action.attended ?? false }],
      }),
    })) };
    return state;
  });
  const [search, setSearch] = useState("");
  const [selectedDiscipline, setSelectedDiscipline] = useState<Discipline | null>(null);
  const [absenceOpen, setAbsenceOpen] = useState(false);
  const pending = useRef(new Set<string>());
  const [pendingKeys, setPendingKeys] = useState(new Set<string>());
  const { createDiscipline: createDisciplineApi, isCreating } = useCreateDiscipline();
  const { setHistoricalAttendance } = useSetHistoricalAttendance();
  const today = optimistic.today ?? academicDate();

  useEffect(() => { if (error?.status === 401) router.replace("/auth/session-expired"); }, [error, router]);

  const disciplines = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("pt-BR");
    return optimistic.disciplines.filter((item) => item.name.toLocaleLowerCase("pt-BR").includes(query)).sort((a, b) => severity(b.status) - severity(a.status) || a.name.localeCompare(b.name, "pt-BR"));
  }, [optimistic.disciplines, search]);
  const cards = disciplines.map((discipline) => {
    const average = disciplineAverage(discipline);
    const absences = discipline.absences;
    const totalLessons = discipline.workloadHours;
    const frequency = totalLessons > 0 ? Math.max(0, ((totalLessons - absences) / totalLessons) * 100) : 0;
    const limit = calculateAbsenceLimit(totalLessons, optimistic.user.maxAbsencePct);
    const risk = calculateAbsenceRisk(absences, limit);
    const result = average === null ? "Sem notas" : average < (discipline.status?.rule.passingScore ?? optimistic.user.passingScore ?? 7) ? "Reprovado" : "Aprovado";
    const tasks = optimistic.tasks.filter((task) => task.disciplineId === discipline.id && task.status === "COMPLETED").length;
    const isLimitReached = totalLessons > 0 && absences >= totalLessons;
    const chosen = discipline.color != null || discipline.icon != null;
    const position = optimistic.disciplines.findIndex((item) => item.id === discipline.id);
    return { discipline, tone: chosen ? disciplineTone(discipline, position) : undefined, icon: discipline.icon, name: discipline.name, teacher: discipline.professor ?? "Professor não informado", room: discipline.classroom ?? "não informada", schedule: scheduleLabel(discipline), hasScheduleWarning: (discipline.schedules ?? []).some((schedule) => !schedule.startTime || !schedule.endTime), average: average === null ? "Sem notas" : `${average.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}/10`, result, attendanceProgress: frequency, riskStatus: risk.status, isLimitReached, linksCount: discipline.materials?.length ?? 0, completedItemsCount: tasks, status: discipline.status };
  });

  async function performAttendance(scheduleId: string, date: string) {
    const discipline = optimistic.disciplines.find((d) => d.schedules?.some((s) => s.id === scheduleId));
    if (discipline && discipline.workloadHours > 0 && discipline.absences >= discipline.workloadHours) {
      toast.add({
        type: "error",
        title: "Limite de carga horária atingido",
        description: "O número de faltas não pode ultrapassar a carga horária total da disciplina.",
      });
      return;
    }
    const key = `${scheduleId}:${date}`;
    if (pending.current.has(key)) return;
    pending.current.add(key); setPendingKeys(new Set(pending.current));
    startTransition(async () => {
      setOptimistic({ type: "attendance", id: scheduleId, date, attended: false });
      try {
        await setHistoricalAttendance({ id: scheduleId, date, attended: false });
        await refetch();
        toast.add({ type: "success", title: "Falta registrada!" });
      } catch (failure) {
        toast.add({ type: "error", title: "Não foi possível registrar a falta", description: failure instanceof ApiException ? failure.message : "A alteração foi desfeita." });
        if (failure instanceof ApiException && failure.status === 401) router.replace("/auth/session-expired");
      } finally { pending.current.delete(key); setPendingKeys(new Set(pending.current)); }
    });
  }

  async function createDiscipline(values: DisciplineFormValues) {
    const timestamp = new Date().toISOString(); const id = `pending-${crypto.randomUUID()}`;
    const input = { ...values, userId: base.user.id };
    const provisional: Discipline = {
      ...input,
      id,
      professor: null,
      classroom: null,
      gradingSystem: "ARITHMETIC",
      absences: 0,
      createdAt: timestamp,
      updatedAt: timestamp,
      evaluations: [],
      materials: [],
      schedules: values.schedules && values.schedules.length > 0
        ? values.schedules.map((s) => ({
            id: `${id}-${s.dayOfWeek}`,
            dayOfWeek: s.dayOfWeek,
            startTime: s.startTime ?? null,
            endTime: s.endTime ?? null,
            disciplineId: id,
            attended: false,
            attendanceSince: `${today}T00:00:00.000Z`,
            attendances: [],
          }))
        : values.days.map((dayOfWeek) => ({
            id: `${id}-${dayOfWeek}`,
            dayOfWeek,
            startTime: values.startTime ?? null,
            endTime: values.endTime ?? null,
            disciplineId: id,
            attended: false,
            attendanceSince: `${today}T00:00:00.000Z`,
            attendances: [],
          })),
    };
    const operation = new Promise<boolean>((resolve) => startTransition(async () => {
      setOptimistic({ type: "add", discipline: provisional });
      try {
        const saved = await createDisciplineApi(input);
        await refetch();
        toast.add({
          type: "success",
          title: "Disciplina adicionada!",
          description: values.startTime ? "Horários salvos com sucesso." : "Defina os horários no calendário.",
        });
        resolve(Boolean(saved));
      }
      catch (failure) {
        toast.add({
          type: "error",
          title: "Não foi possível salvar",
          description: failure instanceof ApiException ? failure.message : "A disciplina não foi adicionada.",
          ...upgradeAction(failure, "disciplines"),
        });
        resolve(false);
      }
    }));
    return operation;
  }

  const recordIntegration = { isSaving: isCreating, createTask: async () => false, createEvaluation: async () => false, createDiscipline };
  function openAbsence(discipline: Discipline) { setSelectedDiscipline(discipline); setAbsenceOpen(true); }
  return { cards, disciplines, tasks: optimistic.tasks, user: optimistic.user, today, refetch, search, setSearch, selectedDiscipline, absenceOpen, setAbsenceOpen, openAbsence, performAttendance, recordIntegration, error: error?.message ?? null, loading: !base.user.id && isLoading, pendingKeys };
}
