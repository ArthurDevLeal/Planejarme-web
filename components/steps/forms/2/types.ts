export const weekDays = ["S", "T", "Q", "Q", "S", "S", "D"] as const;

export interface DisciplineScheduleInfo {
  dayOfWeek: number;
  startTime?: string | null;
  endTime?: string | null;
}

export interface Discipline {
  id: string;
  name: string;
  hours: string;
  days: number[];
  schedules?: DisciplineScheduleInfo[];
}
