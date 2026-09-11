export const weekDays = ["S", "T", "Q", "Q", "S", "S", "D"] as const;

export interface Discipline {
  id: string;
  name: string;
  hours: string;
  days: number[];
}
