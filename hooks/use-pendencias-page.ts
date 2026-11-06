"use client";

import { useEffect, useMemo, useOptimistic, useState, startTransition } from "react";
import { useRouter } from "next/navigation";
import { useSWRConfig } from "swr";
import { tasksApi } from "@/api/resources";
import { invalidateResource } from "@/api/invalidate";
import { useUserDashboard } from "@/hooks/use-user";
import { toast } from "@/components/ui/toast";
import { ApiException } from "@/types/api";
import { academicDate, endOfAcademicDay } from "@/lib/academic-date";
import { formatTaskDueDate, getTaskDateKey, PRIORITY_LABEL } from "@/lib/pendencias-helpers";
import type { Dashboard } from "@/schemas/dashboard/dashboard-schema";
import type { Task, UpdateTaskInput } from "@/schemas/dashboard/task-schema";
import type { TaskFormValues } from "@/schemas/dashboard/forms/task-form-schema";
import type { DisciplineOption } from "@/components/dashboard/new-record/types";
import {
  BOARD_COLUMNS,
  columnForStatus,
  type BoardColumn,
  type BoardColumnId,
  type BoardStatus,
} from "@/components/dashboard/tarefas/pendencias/board-data";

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

type OptimisticTaskAction =
  | { type: "add"; task: Task }
  | { type: "update"; task: Task }
  | { type: "delete"; id: string };

/** Campos que o drawer e o quadro alteram. `dueDate` vem como AAAA-MM-DD. */
export type TaskPatch = Pick<UpdateTaskInput, "title" | "disciplineId" | "dueDate" | "priority" | "status">;

export function usePendenciasPage() {
  const router = useRouter();
  const { mutate } = useSWRConfig();
  const { dashboard, error, refetch, isLoading } = useUserDashboard("me");
  const base = dashboard ?? EMPTY;

  const [optimistic, setOptimistic] = useOptimistic(
    base,
    (state: Dashboard, action: OptimisticTaskAction) => {
      if (action.type === "add") {
        return {
          ...state,
          tasks: [action.task, ...state.tasks],
        };
      }
      if (action.type === "update") {
        return {
          ...state,
          tasks: state.tasks.map((task) =>
            task.id === action.task.id ? action.task : task,
          ),
        };
      }
      if (action.type === "delete") {
        return {
          ...state,
          tasks: state.tasks.filter((task) => task.id !== action.id),
        };
      }
      return state;
    },
  );

  // Dialog states
  const [newRecordOpen, setNewRecordOpen] = useState(false);
  const [newRecordStatus, setNewRecordStatus] = useState<BoardStatus>("PENDING");
  const [openedTaskId, setOpenedTaskId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const today = optimistic.today ?? academicDate();

  useEffect(() => {
    if (error?.status === 401) {
      router.replace("/auth/session-expired");
    }
  }, [error, router]);

  const disciplineOptions: DisciplineOption[] = useMemo(
    () =>
      optimistic.disciplines.map((d) => ({
        id: d.id,
        name: d.name,
      })),
    [optimistic.disciplines],
  );

  const boardColumns: BoardColumn[] = useMemo(() => {
    const columns = Object.fromEntries(
      BOARD_COLUMNS.map((column) => [column.id, { ...column, tasks: [], lateCount: 0 } as BoardColumn]),
    ) as Record<BoardColumnId, BoardColumn>;

    // A tarefa otimista entra no lugar certo e não pula quando a resposta da API chega.
    const sorted = [...optimistic.tasks].sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    for (const task of sorted) {
      const column = columns[columnForStatus(task.status)];
      const completed = task.status === "COMPLETED";
      const taskDate = getTaskDateKey(task.dueDate);
      const late = !completed && taskDate < today;
      const dueDate = formatTaskDueDate(task.dueDate, today, completed);

      if (late) column.lateCount += 1;
      else if (!completed) column.nextDue ??= dueDate.split(" · ")[0];

      column.tasks.push({
        id: task.id,
        title: task.title,
        discipline: task.discipline?.name ?? "Sem disciplina",
        priority: PRIORITY_LABEL[task.priority] ?? "Média",
        dueDate,
        dueState: late ? "late" : taskDate === today ? "today" : undefined,
        attachments: task._count?.materials ?? 0,
        completed,
        syncing: task.id.startsWith("pending-"),
      });
    }

    return BOARD_COLUMNS.map((column) => columns[column.id]);
  }, [optimistic.tasks, today]);

  /** A tela muda na hora; a API sincroniza por trás. Se falhar, o otimista se desfaz e o toast avisa. */
  function sync(
    action: OptimisticTaskAction,
    save: () => Promise<unknown>,
    feedback: { error: string; success?: string; retry?: () => void },
  ) {
    startTransition(async () => {
      setOptimistic(action);
      try {
        await save();
        await invalidateResource("tasks", mutate);
        if (feedback.success) toast.add({ type: "success", title: feedback.success });
      } catch (err) {
        toast.add({
          type: "error",
          title: feedback.error,
          description: err instanceof ApiException ? err.message : "A alteração foi desfeita.",
          actionProps: feedback.retry ? { children: "Tentar de novo", onClick: feedback.retry } : undefined,
        });
        await refetch();
      }
    });
  }

  function createTask(values: TaskFormValues, status = newRecordStatus): Promise<boolean> {
    const timestamp = new Date().toISOString();
    const input = {
      title: values.title,
      disciplineId: values.disciplineId,
      dueDate: endOfAcademicDay(values.dueDate),
      priority: values.priority.toUpperCase(),
      status,
      userId: base.user.id,
    };
    const discipline = base.disciplines.find((d) => d.id === values.disciplineId);

    sync(
      {
        type: "add",
        task: {
          ...input,
          id: `pending-${crypto.randomUUID()}`,
          completedAt: null,
          discipline: discipline ? { id: discipline.id, name: discipline.name } : null,
          createdAt: timestamp,
          updatedAt: timestamp,
        },
      },
      () => tasksApi.create(input),
      { error: "Não foi possível criar a tarefa", retry: () => void createTask(values, status) },
    );
    setNewRecordOpen(false);
    return Promise.resolve(true);
  }

  function patchTask(id: string, patch: TaskPatch, success?: string) {
    const previous = optimistic.tasks.find((task) => task.id === id);
    if (!previous) return;

    const input = { ...patch, ...(patch.dueDate ? { dueDate: endOfAcademicDay(patch.dueDate) } : {}) };
    const discipline = patch.disciplineId ? base.disciplines.find((d) => d.id === patch.disciplineId) : undefined;
    const completedAt =
      patch.status === undefined
        ? previous.completedAt
        : patch.status === "COMPLETED"
          ? new Date().toISOString()
          : null;

    sync(
      {
        type: "update",
        task: {
          ...previous,
          ...input,
          completedAt,
          discipline: discipline ? { id: discipline.id, name: discipline.name } : previous.discipline,
        },
      },
      () => tasksApi.update(id, input),
      { error: "Não foi possível salvar a tarefa", success, retry: () => patchTask(id, patch, success) },
    );
  }

  function moveTask(id: string, status: BoardStatus) {
    const current = optimistic.tasks.find((task) => task.id === id);
    if (current && columnForStatus(current.status) !== columnForStatus(status)) patchTask(id, { status });
  }

  function toggleTask(id: string, completed: boolean) {
    patchTask(id, { status: completed ? "COMPLETED" : "PENDING" }, completed ? "Tarefa concluída!" : "Tarefa reaberta!");
  }

  function deleteTask(id: string) {
    sync({ type: "delete", id }, () => tasksApi.remove(id), {
      error: "Não foi possível excluir a tarefa",
      success: "Tarefa na lixeira. Você pode restaurá-la em até 30 dias.",
    });
  }

  function openTask(id: string) {
    setOpenedTaskId(id);
    setDrawerOpen(true);
  }

  function openDelete(task: Task) {
    // O diálogo fica fora do drawer: com ele aberto, o clique na confirmação contaria como clique fora.
    setDrawerOpen(false);
    setDeletingTask(task);
    setDeleteOpen(true);
  }

  function openAddInColumn(status: BoardStatus) {
    setNewRecordStatus(status);
    setNewRecordOpen(true);
  }

  // O botão "Nova tarefa" do topo abre sem coluna: volta para "A fazer" ao fechar.
  function changeNewRecordOpen(open: boolean) {
    setNewRecordOpen(open);
    if (!open) setNewRecordStatus("PENDING");
  }

  const cardError = base.user.id ? null : (error?.message ?? null);
  const loading = !base.user.id && !cardError && isLoading;

  // Objeto simples: createTask é recriada a cada render, então memoizar não traria ganho.
  const recordIntegration = {
    isSaving: false,
    createTask,
    createEvaluation: async () => false,
    createDiscipline: async () => false,
  };

  return {
    loading,
    error: cardError,
    boardColumns,
    disciplineOptions,
    newRecordOpen,
    setNewRecordOpen: changeNewRecordOpen,
    openedTask: optimistic.tasks.find((task) => task.id === openedTaskId) ?? null,
    drawerOpen,
    setDrawerOpen,
    deletingTask,
    deleteOpen,
    setDeleteOpen,
    recordIntegration,
    patchTask,
    moveTask,
    deleteTask,
    toggleTask,
    openTask,
    openDelete,
    openAddInColumn,
  };
}
