import type { AbsenceCount, CalendarEvent, CalendarView, RiskLevel } from "./types";

export const WEEKDAYS_SHORT = ["DOM", "SEG", "TER", "QUA", "QUI", "SEX", "SÁB"];

export const toKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const fromKey = (key: string) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
};

export const addDays = (d: Date, n: number) => {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
};

export const startOfWeek = (d: Date) => addDays(d, -d.getDay());

export function getMonthGrid(cursor: Date): Date[] {
  const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
  const last = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0);
  const start = startOfWeek(first);
  const end = addDays(startOfWeek(last), 6);
  const total = Math.round((end.getTime() - start.getTime()) / 86_400_000) + 1;
  return Array.from({ length: total }, (_, i) => addDays(start, i));
}

export function getWeekDays(cursor: Date): Date[] {
  const start = startOfWeek(cursor);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function getPeriodTitle(view: CalendarView, cursor: Date) {
  if (view === "month") {
    return capitalize(
      new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" }).format(cursor)
    );
  }
  if (view === "week") {
    const days = getWeekDays(cursor);
    const fmt = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "short" });
    return `${fmt.format(days[0])} – ${fmt.format(days[6])}`;
  }
  return "Próximos 30 dias";
}

export function formatLongDate(key: string, time: string | null) {
  const text = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(fromKey(key));
  return time ? `${text} às ${time}` : `${text} · Horário sem definição`;
}

export function groupByDay(events: CalendarEvent[]) {
  const map = new Map<string, CalendarEvent[]>();
  for (const e of events) {
    const list = map.get(e.date) ?? [];
    list.push(e);
    map.set(e.date, list);
  }
  for (const list of map.values()) list.sort((a, b) => (a.time ?? "99:99").localeCompare(b.time ?? "99:99"));
  return map;
}

/** RN02: verde < 60% do limite, amarelo 60–89%, vermelho >= 90%. */
export function getRiskLevel({ used, max }: AbsenceCount): RiskLevel {
  if (max === 0) return used > 0 ? "critical" : "ok";
  const ratio = used / max;
  if (ratio >= 0.9) return "critical";
  if (ratio >= 0.6) return "warning";
  return "ok";
}

export const RISK_LABEL: Record<RiskLevel, string> = {
  ok: "Normal",
  warning: "Atenção",
  critical: "Crítico",
};

export const RISK_DOT: Record<RiskLevel, string> = {
  ok: "bg-affirmative",
  warning: "bg-chart-3",
  critical: "bg-destructive",
};

/** Cores do evento, somente tokens do tema (globals.css). */
export function eventTone(e: CalendarEvent) {
  if (e.kind === "class") return "border-transparent bg-surface-muted/60 text-foreground";
  if (e.kind === "evaluation") return "border-chart-3 bg-chart-3/25 text-foreground";
  switch (e.status) {
    case "late":
      return "border-destructive bg-destructive/20 text-foreground";
    case "done":
      return "border-affirmative/50 bg-affirmative/15 text-foreground-muted line-through";
    default:
      return "border-primary bg-primary/20 text-foreground";
  }
}

export function dotTone(e: CalendarEvent) {
  if (e.kind === "class") return "bg-foreground-muted";
  if (e.kind === "evaluation") return "bg-chart-3";
  if (e.status === "late") return "bg-destructive";
  if (e.status === "done") return "bg-affirmative";
  return "bg-primary";
}
