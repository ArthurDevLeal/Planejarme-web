export const ACADEMIC_TIME_ZONE = "America/Sao_Paulo";
export function academicDate(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: ACADEMIC_TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit",
  }).format(now);
}
export function shiftDate(date: string, days: number): string {
  const result = new Date(`${date}T12:00:00Z`);
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
}
export function weekday(date: string): number {
  return new Date(`${date}T12:00:00Z`).getUTCDay();
}
export function endOfAcademicDay(date: string): string {
  return new Date(`${date}T23:59:00-03:00`).toISOString();
}
