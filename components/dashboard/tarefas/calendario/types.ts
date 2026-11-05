export type EventKind = "class" | "evaluation" | "task";
export type TaskStatus = "pending" | "done" | "late";
export type CalendarView = "month" | "week" | "list";
export type RiskLevel = "ok" | "warning" | "critical";

export interface CalendarEvent {
  id: string;
  kind: EventKind;
  title: string;
  subject: string;
  /** YYYY-MM-DD */
  date: string;
  /** HH:mm */
  time: string | null;
  /** HH:mm, só aulas têm fim definido. */
  endTime?: string | null;
  /** Posição da disciplina na lista, define a cor. -1 = sem disciplina. */
  tone: number;
  scheduleId?: string;
  disciplineId?: string;
  room?: string;
  professor?: string;
  // Evaluation
  content?: string;
  weight?: number;
  grade?: number | null;
  targetAverage?: number;
  // Task
  status?: TaskStatus;
  priority?: "Alta" | "Média" | "Baixa";
  attachment?: { label: string; href: string };
}

export interface AbsenceCount {
  used: number;
  max: number;
}

export interface SubjectMeta {
  id: string;
  name: string;
  whatsappHref?: string;
}
