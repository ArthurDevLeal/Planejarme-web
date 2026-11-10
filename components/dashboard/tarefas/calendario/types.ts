export type EventKind = "class" | "evaluation" | "task";
export type TaskStatus = "pending" | "done" | "late";
export type CalendarView = "month" | "week" | "list";
export type RiskLevel = "ok" | "warning" | "critical";

export interface CalendarEvent {
  id: string;
  kind: EventKind;
  title: string;
  subject: string;
  date: string;
  time: string | null;
  endTime?: string | null;
  tone: number;
  scheduleId?: string;
  disciplineId?: string;
  room?: string;
  professor?: string;
  content?: string;
  weight?: number;
  grade?: number | null;
  targetAverage?: number;
  status?: TaskStatus;
  priority?: "Alta" | "Média" | "Baixa";
  attachment?: { label: string; href: string };
}

export interface AbsenceCount {
  used: number;
  max: number;
}

export interface SubjectMeta {
  /** Índice na paleta de disciplinas (cor escolhida ou posição). */
  tone?: number;
  id: string;
  name: string;
  whatsappHref?: string;
}
