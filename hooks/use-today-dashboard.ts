"use client";
import type { RecordType } from "@/components/dashboard/new-record/config";
import { toast } from "@/components/ui/toast";
import {
  presence,
  putDiscipline,
  putEvaluation,
  putTask,
  taskStatus,
  todayView,
  type DashboardUpdate,
} from "@/hooks/today-dashboard-data";
import { useCreateDiscipline } from "@/hooks/use-disciplines";
import { useCreateEvaluation } from "@/hooks/use-evaluations";
import { useSetAttendance } from "@/hooks/use-schedules";
import { useCreateTask, useSetTaskCompletion } from "@/hooks/use-tasks";
import { useUserDashboard } from "@/hooks/use-user";
import { academicDate, endOfAcademicDay } from "@/lib/academic-date";
import type { Dashboard } from "@/schemas/dashboard/dashboard-schema";
import type { DisciplineFormValues } from "@/schemas/dashboard/forms/discipline-form-schema";
import type { EvaluationFormValues } from "@/schemas/dashboard/forms/evaluation-form-schema";
import type { TaskFormValues } from "@/schemas/dashboard/forms/task-form-schema";
import { ApiException } from "@/types/api";
import { useRouter } from "next/navigation";
import { startTransition, useEffect, useMemo, useOptimistic, useRef, useState } from "react";
import useSWR from "swr";
import { materialsApi } from "@/api/resources";
import { routes } from "@/api/routes";
import { getPendingInboxMaterials } from "@/lib/inbox-helpers";
import type { Material } from "@/schemas/dashboard/material-schema";
import type { InboxFile } from "@/components/dashboard/visao-hoje/inbox-card";

export interface TodayDashboardInitialData {
  initialData?: Dashboard;
  initialError?: string;
  initialDate: string;
}
const emptyDashboard: Dashboard = {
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

export function useTodayDashboard({ initialData, initialError, initialDate }: TodayDashboardInitialData) {
  const router = useRouter();
  const { dashboard, error, refetch, isLoading } = useUserDashboard(
    initialData?.user.id ?? "me",
    initialData,
  );
  const base = dashboard ?? initialData ?? emptyDashboard;
  const [settledOperations, setSettledOperations] = useState<Set<string>>(new Set());
  const [optimistic, dispatch] = useOptimistic(
    { data: base, settledOperations },
    (state, action: { id: string; update: DashboardUpdate }) =>
      state.settledOperations.has(action.id) ? state : { ...state, data: action.update(state.data) },
  );
  const pending = useRef(new Set<string>());
  const [pendingKeys, setPendingKeys] = useState<Set<string>>(new Set());
  const [newRecordOpen, setNewRecordOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<RecordType | null>(null);
  const { createTask: saveTask, isCreating: isCreatingTask } = useCreateTask();
  const { createEvaluation: saveEvaluation, isCreating: isCreatingEvaluation } = useCreateEvaluation();
  const { createDiscipline: saveDiscipline, isCreating: isCreatingDiscipline } = useCreateDiscipline();
  const { setTaskCompletion } = useSetTaskCompletion();
  const { setAttendance } = useSetAttendance();
  const isSaving =
    isCreatingTask || isCreatingEvaluation || isCreatingDiscipline || pendingKeys.has("create");
  const today = optimistic.data.today ?? initialDate;
  const view = todayView(optimistic.data, today);

  const activeSemesterId = useMemo(() => {
    const semesters = optimistic.data.semesters ?? initialData?.semesters ?? [];
    return semesters.find((s) => s.isCurrent)?.id ?? semesters[0]?.id;
  }, [optimistic.data.semesters, initialData?.semesters]);

  const userId = base.user.id || initialData?.user?.id || "me";
  const materialsKey = userId ? routes.materials.byUser(userId, activeSemesterId) : null;
  const {
    data: rawMaterials,
    isLoading: isLoadingMaterials,
    error: materialsError,
  } = useSWR<Material[]>(
    materialsKey,
    async () => {
      if (!materialsKey) return [];
      return materialsApi.list(materialsKey);
    },
    { revalidateOnFocus: false },
  );

  const inboxFiles: InboxFile[] = useMemo(() => {
    const unassignedMaterials = getPendingInboxMaterials(rawMaterials ?? []).map((m) => ({
      id: m.id,
      name: m.title || "Arquivo sem título",
    }));

    const combined = [...unassignedMaterials, ...view.inboxFiles];
    const seen = new Set<string>();
    return combined.filter((item) => {
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });
  }, [rawMaterials, view.inboxFiles]);

  useEffect(() => {
    if (error?.status === 401) router.replace("/auth/session-expired");
  }, [error, router]);
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (academicDate() !== today) void refetch();
    }, 60_000);
    return () => window.clearInterval(timer);
  }, [today, refetch]);

  function perform(
    key: string,
    update: DashboardUpdate,
    save: () => Promise<DashboardUpdate>,
  ): Promise<boolean> {
    if (pending.current.has(key)) return Promise.resolve(false);
    const id = crypto.randomUUID();
    pending.current.add(key);
    setPendingKeys(new Set(pending.current));
    return new Promise((resolve) => {
      startTransition(async () => {
        dispatch({ id, update });
        let success = false;
        try {
          const confirmed = await save();
          setSettledOperations((current) => new Set(current).add(id));
          await refetch((current) => confirmed(current ?? base), { revalidate: false });
          success = true;
        } catch (failure) {
          toast.add({
            type: "error",
            title: "Não foi possível salvar",
            description:
              failure instanceof ApiException
                ? failure.message
                : "Tente novamente. A alteração foi desfeita.",
          });
          if (failure instanceof ApiException && failure.status === 401)
            router.replace("/auth/session-expired");
        } finally {
          // Retira apenas esta operação da projeção otimista, mesmo com outras ações em andamento.
          setSettledOperations((current) => current.has(id) ? current : new Set(current).add(id));
          pending.current.delete(key);
          setPendingKeys(new Set(pending.current));
          resolve(success);
        }
      });
    });
  }

  function createTask(values: TaskFormValues) {
    const timestamp = new Date().toISOString();
    const id = `pending-${crypto.randomUUID()}`;
    const input = {
      ...values,
      userId: base.user.id,
      dueDate: endOfAcademicDay(values.dueDate),
      priority: values.priority.toUpperCase(),
      status: "PENDING",
    };
    const provisional = {
      ...input,
      id,
      disciplineId: values.disciplineId,
      completedAt: null,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    return finishCreation(
      perform("create", putTask(provisional), async () => putTask(await saveTask(input), id)),
      "Tarefa criada!",
    );
  }
  function createEvaluation(values: EvaluationFormValues) {
    const timestamp = new Date().toISOString();
    const id = `pending-${crypto.randomUUID()}`;
    const input = { ...values, weight: values.weight ?? 1, date: timestamp };
    return finishCreation(
      perform(
        "create",
        putEvaluation({ ...input, id, createdAt: timestamp, updatedAt: timestamp }),
        async () => putEvaluation(await saveEvaluation(input), id),
      ),
      "Nota lançada!",
    );
  }
  function createDiscipline(values: DisciplineFormValues) {
    const timestamp = new Date().toISOString();
    const id = `pending-${crypto.randomUUID()}`;
    const input = { ...values, userId: base.user.id };
    const provisional = {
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
          }))
        : values.days.map((dayOfWeek) => ({
            id: `${id}-${dayOfWeek}`,
            dayOfWeek,
            startTime: values.startTime ?? null,
            endTime: values.endTime ?? null,
            disciplineId: id,
            attended: false,
            attendanceSince: `${today}T00:00:00.000Z`,
          })),
    };
    return finishCreation(
      perform("create", putDiscipline(provisional, today), async () =>
        putDiscipline(await saveDiscipline(input), today, id),
      ),
      "Disciplina adicionada!",
      values.startTime
        ? "Os dias e horários foram salvos com sucesso."
        : "Os dias foram salvos. Defina os horários no calendário.",
    );
  }

  const cardError = base.user.id ? null : (error?.message ?? initialError ?? null);
  const loading = !base.user.id && !cardError && isLoading;

  async function finishCreation(operation: Promise<boolean>, title: string, description?: string) {
    const success = await operation;
    if (success) {
      toast.add({ type: "success", title, description });
      setNewRecordOpen(false);
    }
    return success;
  }
  function toggleTask(id: string, completed: boolean) {
    const previous = base.tasks.find((task) => task.id === id);
    void perform(id, taskStatus(id, completed), async () => {
      const saved = await setTaskCompletion({ id, completed });
      return putTask({ ...previous, ...saved });
    });
  }
  function toggleAttendance(id: string, attended: boolean) {
    void perform(id, presence(id, attended), async () => {
      const saved = await setAttendance({ id, attended });
      return presence(saved.scheduleId, saved.attended);
    });
  }
  function onNewRecordOpenChange(nextOpen: boolean) {
    if (isSaving || !base.user.id) return;
    if (nextOpen) setSelectedRecord(null);
    setNewRecordOpen(nextOpen);
  }
  function onBack() {
    if (!isSaving) setSelectedRecord(null);
  }
  function onClose() {
    if (!isSaving) setNewRecordOpen(false);
  }
  const isPending = (id: string) => id.startsWith("pending-") || pendingKeys.has(id);
  return {
    userName: base.user.name || undefined,
    message: base.user.id ? view.message : (cardError ?? ""),
    classes: view.classes.map((item) => ({ ...item, isPending: isPending(item.id) })),
    subjects: view.subjects,
    groups: view.groups.map((group) => ({
      ...group,
      items: group.items.map((item) => ({ ...item, isPending: isPending(item.id) })),
    })),
    scheduleState: {
      error: cardError,
      isLoading: loading,
      isEmpty: !loading && !view.classes.length,
      emptyMessage: "Você não tem aulas hoje.",
    },
    subjectState: {
      error: cardError,
      isLoading: loading,
      isEmpty: !loading && !view.subjects.length,
      emptyMessage: "Você ainda não cadastrou disciplinas.",
    },
    assignmentState: {
      error: cardError,
      isLoading: loading,
      isEmpty: !loading && !view.groups.length,
      emptyMessage: "Nenhuma entrega ou avaliação para os próximos três dias.",
    },
    inboxFiles,
    inboxState: {
      error: cardError || (materialsError ? "Não foi possível carregar os arquivos da caixa de entrada." : null),
      isLoading: loading || (isLoadingMaterials && !initialData),
      isEmpty: !(loading || (isLoadingMaterials && !initialData)) && inboxFiles.length === 0,
      emptyMessage: "Nenhum arquivo ou link pendente para classificar.",
    },
    newRecordOpen,
    selectedRecord,
    onNewRecordOpenChange,
    onSelectRecord: setSelectedRecord,
    onBack,
    onClose,
    toggleTask,
    toggleAttendance,
    recordIntegration: { isSaving, createTask, createEvaluation, createDiscipline },
  };
}
