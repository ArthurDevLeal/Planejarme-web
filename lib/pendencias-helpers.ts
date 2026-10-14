import { academicDate, shiftDate, weekday } from "./academic-date";
import type { Task } from "@/schemas/dashboard/task-schema";

export type PendenciasListSectionId = "overdue" | "upcoming" | "completed";

export const PRIORITY_LABEL: Record<string, "Alta" | "Média" | "Baixa"> = {
  HIGH: "Alta",
  MEDIUM: "Média",
  LOW: "Baixa",
  high: "Alta",
  medium: "Média",
  low: "Baixa",
  Alta: "Alta",
  Média: "Média",
  Baixa: "Baixa",
};

export const PRIORITY_DIFF_MAP: Record<string, "high" | "medium" | "low"> = {
  HIGH: "high",
  MEDIUM: "medium",
  LOW: "low",
  high: "high",
  medium: "medium",
  low: "low",
  Alta: "high",
  Média: "medium",
  Baixa: "low",
};

const DAY_NAMES = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const MONTH_NAMES = [
  "jan", "fev", "mar", "abr", "mai", "jun",
  "jul", "ago", "set", "out", "nov", "dez",
];

export function getTaskDateKey(dateIso: string): string {
  try {
    return academicDate(new Date(dateIso));
  } catch {
    return dateIso.slice(0, 10);
  }
}

export function formatTaskDueDate(dueDateIso: string, today: string, isCompleted: boolean): string {
  if (isCompleted) {
    return "Concluída";
  }

  const taskDate = getTaskDateKey(dueDateIso);

  if (taskDate < today) {
    const yesterday = shiftDate(today, -1);
    if (taskDate === yesterday) {
      return "Venceu ontem";
    }
    const [year, month, day] = taskDate.split("-").map(Number);
    const monthName = MONTH_NAMES[month - 1] ?? "";
    return `Venceu em ${day} ${monthName}`;
  }

  if (taskDate === today) {
    return "Hoje · 23:59";
  }

  const tomorrow = shiftDate(today, 1);
  if (taskDate === tomorrow) {
    return "Amanhã · 23:59";
  }

  const inSixDays = shiftDate(today, 6);
  const [year, month, day] = taskDate.split("-").map(Number);
  const monthName = MONTH_NAMES[month - 1] ?? "";

  if (taskDate <= inSixDays) {
    const dayOfWeek = weekday(taskDate);
    const dayName = DAY_NAMES[dayOfWeek] ?? "";
    return `${dayName}, ${day} ${monthName}`;
  }

  return `${day} ${monthName}`;
}

export function getTaskSectionId(task: Task, today: string): PendenciasListSectionId {
  if (task.status === "COMPLETED") {
    return "completed";
  }
  const taskDate = getTaskDateKey(task.dueDate);
  if (taskDate < today) {
    return "overdue";
  }
  return "upcoming";
}
