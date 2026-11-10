export const weekDays = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"] as const;

export interface DayTime {
  startTime?: string;
  endTime?: string;
}

export interface Discipline {
  id: string;
  name: string;
  hours: string;
  days: number[];
  times?: Record<number, DayTime>;
}
