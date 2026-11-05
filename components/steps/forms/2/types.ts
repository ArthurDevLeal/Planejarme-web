export const weekDays = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"] as const;

export interface Discipline {
  id: string;
  name: string;
  hours: string;
  days: number[];
}
