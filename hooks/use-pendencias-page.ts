"use client";

import { useEffect, useMemo, useOptimistic, useState, startTransition } from "react";
import { useRouter } from "next/navigation";
import { useSWRConfig } from "swr";
import { tasksApi } from "@/api/resources";
import { invalidateResource } from "@/api/invalidate";
import { useUserDashboard } from "@/hooks/use-user";
import { toast } from "@/components/ui/toast";
import { ApiException } from "@/types/api";
import { academicDate, endOfAcademicDay, shiftDate, weekday } from "@/lib/academic-date";
import {
  formatTaskDueDate,
  getTaskDateKey,
  getTaskSectionId,
  PRIORITY_LABEL,
} from "@/lib/pendencias-helpers";
import type { Dashboard } from "@/schemas/dashboard/dashboard-schema";
import type { Task } from "@/schemas/dashboard/task-schema";
import type { TaskFormValues, TaskPriority } from "@/schemas/dashboard/forms/task-form-schema";
import type { DisciplineOption } from "@/components/dashboard/new-record/types";
import type { BoardColumn, BoardTask } from "@/components/dashboard/tarefas/pendencias/board-data";
import type { ListTask } from "@/components/dashboard/tarefas/pendencias/list-data";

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

export interface PendenciasPageInitialData {
  initialData?: Dashboard;
  initialError?: string;
  initialDate: string;
}

type OptimisticTaskAction =
  | { type: "add"; task: Task }
  | { type: "update"; task: Task }
  | { type: "toggle"; id: string; completed: boolean }
  | { type: "delete"; id: string };

export function usePendenciasPage({
  initialData,
  initialError,
  initialDate,
}: PendenciasPageInitialData) {
  const router = useRouter();
  const { mutate } = useSWRConfig();
  const { dashboard, error, refetch, isLoading } = useUserDashboard(
    initialData?.user.id ?? "me",
    initialData,
  );
  const base = dashboard ?? initialData ?? EMPTY;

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
      if (action.type === "toggle") {
        return {
          ...state,
          tasks: state.tasks.map((task) =>
            task.id === action.id
              ? {
                  ...task,
                  status: action.completed ? "COMPLETED" : "PENDING",
                  completedAt: action.completed ? new Date().toISOString() : null,
                }
              : task,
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

  const [search, setSearch] = useState("");
  const [view, setView] = useState<"list" | "kanban">("list");
  const [availableFilters, setAvailableFilters] = useState<string[]>([
    "Alta prioridade",
    "Esta semana",
    "Em atraso",
  ]);
  const [activeFilters, setActiveFilters] = useState<string[]>([]);

  // Dialog states
  const [newRecordOpen, setNewRecordOpen] = useState(false);
  const [newRecordPriority, setNewRecordPriority] = useState<TaskPriority>("medium");
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const today = optimistic.today ?? initialDate ?? academicDate();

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

  function toggleFilter(filterName: string) {
    setActiveFilters((current) =>
      current.includes(filterName)
        ? current.filter((f) => f !== filterName)
        : [...current, filterName],
    );
  }

  function removeFilterTag(filterName: string) {
    setAvailableFilters((current) => current.filter((f) => f !== filterName));
    setActiveFilters((current) => current.filter((f) => f !== filterName));
  }

  const filteredTasks = useMemo(() => {
    let list = optimistic.tasks;

    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter((task) => {
        const titleMatch = task.title.toLowerCase().includes(q);
        const disciplineMatch =
          task.discipline?.name?.toLowerCase().includes(q) ?? false;
        return titleMatch || disciplineMatch;
      });
    }

    if (activeFilters.includes("Alta prioridade")) {
      list = list.filter((task) => {
        const p = task.priority.toUpperCase();
        return p === "HIGH" || p === "URGENT";
      });
    }

    if (activeFilters.includes("Esta semana")) {
      const weekStart = shiftDate(today, -weekday(today));
      const weekEnd = shiftDate(weekStart, 7);
      list = list.filter((task) => {
        const taskDate = getTaskDateKey(task.dueDate);
        return taskDate >= weekStart && taskDate < weekEnd;
      });
    }

    if (activeFilters.includes("Em atraso")) {
      list = list.filter((task) => {
        if (task.status === "COMPLETED") return false;
        const taskDate = getTaskDateKey(task.dueDate);
        return taskDate < today;
      });
    }

    return list;
  }, [optimistic.tasks, search, activeFilters, today]);

  // List Sections Mapping
  const listSections = useMemo(() => {
    const overdueTasks: (ListTask & { raw: Task })[] = [];
    const upcomingTasks: (ListTask & { raw: Task })[] = [];
    const completedTasks: (ListTask & { raw: Task })[] = [];

    for (const task of filteredTasks) {
      const isCompleted = task.status === "COMPLETED";
      const sectionId = getTaskSectionId(task, today);
      const item: ListTask & { raw: Task } = {
        id: task.id,
        title: task.title,
        discipline: task.discipline?.name ?? "Sem disciplina",
        priority: PRIORITY_LABEL[task.priority] ?? "Média",
        dueDate: formatTaskDueDate(task.dueDate, today, isCompleted),
        state: sectionId,
        raw: task,
      };

      if (sectionId === "overdue") {
        overdueTasks.push(item);
      } else if (sectionId === "upcoming") {
        upcomingTasks.push(item);
      } else {
        completedTasks.push(item);
      }
    }

    return [
      {
        id: "overdue" as const,
        title: "Em atraso",
        tasks: overdueTasks,
      },
      {
        id: "upcoming" as const,
        title: "Vence hoje e esta semana",
        tasks: upcomingTasks,
      },
      {
        id: "completed" as const,
        title: "Concluídas recentemente",
        tasks: completedTasks,
      },
    ];
  }, [filteredTasks, today]);

  // Board Columns Mapping
  const boardColumns: BoardColumn[] = useMemo(() => {
    const lowTasks: (BoardTask & { raw: Task })[] = [];
    const mediumTasks: (BoardTask & { raw: Task })[] = [];
    const highTasks: (BoardTask & { raw: Task })[] = [];
    const doneTasks: (BoardTask & { raw: Task })[] = [];

    for (const task of filteredTasks) {
      const isCompleted = task.status === "COMPLETED";
      const p = task.priority.toUpperCase();
      const taskDate = getTaskDateKey(task.dueDate);
      const dueState =
        taskDate < today && !isCompleted
          ? "late"
          : taskDate === today
            ? "today"
            : undefined;

      const item: BoardTask & { raw: Task } = {
        id: task.id,
        title: task.title,
        discipline: task.discipline?.name ?? "Sem disciplina",
        priority: PRIORITY_LABEL[task.priority] ?? "Média",
        dueDate: formatTaskDueDate(task.dueDate, today, isCompleted),
        dueState,
        assignees: [],
        accent:
          p === "HIGH" || p === "URGENT"
            ? "orange"
            : p === "LOW"
              ? "blue"
              : isCompleted
                ? "green"
                : "violet",
        raw: task,
      };

      if (isCompleted) {
        doneTasks.push(item);
      } else if (p === "LOW") {
        lowTasks.push(item);
      } else if (p === "HIGH" || p === "URGENT") {
        highTasks.push(item);
      } else {
        mediumTasks.push(item);
      }
    }

    return [
      {
        id: "low",
        title: "Baixa prioridade",
        tone: "blue",
        tasks: lowTasks,
      },
      {
        id: "medium",
        title: "Média prioridade",
        tone: "violet",
        tasks: mediumTasks,
      },
      {
        id: "high",
        title: "Alta prioridade",
        tone: "orange",
        tasks: highTasks,
      },
      {
        id: "done",
        title: "Concluídas",
        tone: "green",
        tasks: doneTasks,
      },
    ];
  }, [filteredTasks, today]);

  // Mutations
  async function createTask(values: TaskFormValues): Promise<boolean> {
    if (!base.user.id) return false;
    const timestamp = new Date().toISOString();
    const id = `pending-${crypto.randomUUID()}`;
    const isoDueDate = endOfAcademicDay(values.dueDate);
    const upperPriority = values.priority.toUpperCase();

    const provisional: Task = {
      id,
      title: values.title,
      disciplineId: values.disciplineId,
      dueDate: isoDueDate,
      priority: upperPriority,
      status: "PENDING",
      completedAt: null,
      userId: base.user.id,
      discipline: base.disciplines.find((d) => d.id === values.disciplineId)
        ? {
            id: values.disciplineId,
            name: base.disciplines.find((d) => d.id === values.disciplineId)!.name,
          }
        : null,
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    startTransition(() => {
      setOptimistic({ type: "add", task: provisional });
    });

    try {
      setIsSaving(true);
      await tasksApi.create({
        title: values.title,
        disciplineId: values.disciplineId,
        dueDate: isoDueDate,
        priority: upperPriority,
        status: "PENDING",
        userId: base.user.id,
      });
      await invalidateResource("tasks", mutate);
      toast.add({
        type: "success",
        title: "Tarefa criada!",
        description: "Sua tarefa foi adicionada com sucesso.",
      });
      setNewRecordOpen(false);
      return true;
    } catch (err) {
      const message =
        err instanceof ApiException
          ? err.message
          : "Não foi possível criar a tarefa.";
      toast.add({ type: "error", title: "Erro ao criar", description: message });
      refetch();
      return false;
    } finally {
      setIsSaving(false);
    }
  }

  async function updateTask(id: string, values: TaskFormValues): Promise<boolean> {
    const previous = optimistic.tasks.find((t) => t.id === id);
    if (!previous) return false;

    const isoDueDate = endOfAcademicDay(values.dueDate);
    const upperPriority = values.priority.toUpperCase();

    const updated: Task = {
      ...previous,
      title: values.title,
      disciplineId: values.disciplineId,
      dueDate: isoDueDate,
      priority: upperPriority,
      discipline: base.disciplines.find((d) => d.id === values.disciplineId)
        ? {
            id: values.disciplineId,
            name: base.disciplines.find((d) => d.id === values.disciplineId)!.name,
          }
        : null,
      updatedAt: new Date().toISOString(),
    };

    startTransition(() => {
      setOptimistic({ type: "update", task: updated });
    });

    try {
      setIsSaving(true);
      await tasksApi.update(id, {
        title: values.title,
        disciplineId: values.disciplineId,
        dueDate: isoDueDate,
        priority: upperPriority,
      });
      await invalidateResource("tasks", mutate);
      toast.add({
        type: "success",
        title: "Tarefa atualizada!",
        description: "As alterações foram salvas com sucesso.",
      });
      setEditingTask(null);
      setEditOpen(false);
      return true;
    } catch (err) {
      const message =
        err instanceof ApiException
          ? err.message
          : "Não foi possível atualizar a tarefa.";
      toast.add({ type: "error", title: "Erro ao atualizar", description: message });
      refetch();
      return false;
    } finally {
      setIsSaving(false);
    }
  }

  async function toggleTask(id: string, completed: boolean) {
    startTransition(() => {
      setOptimistic({ type: "toggle", id, completed });
    });

    try {
      if (completed) {
        await tasksApi.complete(id);
      } else {
        await tasksApi.update(id, { status: "PENDING" });
      }
      await invalidateResource("tasks", mutate);
      toast.add({
        type: "success",
        title: completed ? "Tarefa concluída!" : "Tarefa reaberta!",
        description: completed
          ? "Parabéns por finalizar mais uma entrega."
          : "A tarefa voltou para as pendências.",
      });
    } catch (err) {
      const message =
        err instanceof ApiException
          ? err.message
          : "Não foi possível atualizar o status da tarefa.";
      toast.add({ type: "error", title: "Erro", description: message });
      refetch();
    }
  }

  async function deleteTask(id: string): Promise<void> {
    startTransition(() => {
      setOptimistic({ type: "delete", id });
    });

    try {
      setIsDeleting(true);
      await tasksApi.remove(id);
      await invalidateResource("tasks", mutate);
      toast.add({
        type: "success",
        title: "Tarefa na lixeira",
        description: "Você pode restaurá-la em até 30 dias.",
      });
      setDeletingTask(null);
      setDeleteOpen(false);
    } catch (err) {
      const message =
        err instanceof ApiException
          ? err.message
          : "Não foi possível excluir a tarefa.";
      toast.add({ type: "error", title: "Erro ao excluir", description: message });
      refetch();
    } finally {
      setIsDeleting(false);
    }
  }

  function openEdit(task: Task) {
    setEditingTask(task);
    setEditOpen(true);
  }

  function openDelete(task: Task) {
    setDeletingTask(task);
    setDeleteOpen(true);
  }

  function openAddInColumn(columnId: string) {
    if (columnId === "low" || columnId === "medium" || columnId === "high") {
      setNewRecordPriority(columnId as TaskPriority);
    } else {
      setNewRecordPriority("medium");
    }
    setNewRecordOpen(true);
  }

  const cardError = base.user.id ? null : (error?.message ?? initialError ?? null);
  const loading = !base.user.id && !cardError && isLoading;

  // Objeto simples: createTask é recriada a cada render, então memoizar não traria ganho.
  const recordIntegration = {
    isSaving,
    createTask,
    createEvaluation: async () => false,
    createDiscipline: async () => false,
  };

  return {
    loading,
    error: cardError,
    view,
    setView,
    search,
    setSearch,
    availableFilters,
    activeFilters,
    toggleFilter,
    removeFilterTag,
    listSections,
    boardColumns,
    disciplineOptions,
    newRecordOpen,
    setNewRecordOpen,
    newRecordPriority,
    editingTask,
    editOpen,
    setEditOpen,
    deletingTask,
    deleteOpen,
    setDeleteOpen,
    isSaving,
    isDeleting,
    recordIntegration,
    createTask,
    updateTask,
    deleteTask,
    toggleTask,
    openEdit,
    openDelete,
    openAddInColumn,
  };
}
