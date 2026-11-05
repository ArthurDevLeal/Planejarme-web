import type { AbsenceCount, CalendarEvent, CalendarView, RiskLevel } from "./types";

/** Índice de Date.getDay(): 0 = domingo. */
export const WEEKDAYS_SHORT = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
/** Ordem das colunas: a semana acadêmica começa na segunda. */
export const WEEK_ORDER = [...WEEKDAYS_SHORT.slice(1), WEEKDAYS_SHORT[0]];

/** Janela da grade semanal: 06:00 até 23:59. */
export const FIRST_HOUR = 6;
export const LAST_HOUR = 23;
const DEFAULT_DURATION = 60;
/** Altura mínima para o card caber título e horário; também conta na detecção de colisão. */
const MIN_BLOCK = 50;

export const timeToMinutes = (time: string) => {
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
};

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

export const startOfWeek = (d: Date) => addDays(d, -((d.getDay() + 6) % 7));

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

/** Tons pastel por disciplina; a tinta mantém AA sobre o fundo e serve de fundo forte para provas. */
const SUBJECT_TONES = [
  { bg: "#DCE9FF", ink: "#1C3FA8" },
  { bg: "#FFE0E6", ink: "#A8264A" },
  { bg: "#EADFFF", ink: "#5B32B4" },
  { bg: "#FFF0C2", ink: "#7A5200" },
  { bg: "#D3F5E6", ink: "#0B6B4F" },
  { bg: "#FFE3CC", ink: "#A3470B" },
];
const NEUTRAL_TONE = { bg: "#EAF0FC", ink: "#0B1530" };

export const toneAt = (index: number) => (index < 0 ? NEUTRAL_TONE : SUBJECT_TONES[index % SUBJECT_TONES.length]);

/** Prova é o único evento de fundo forte: precisa saltar aos olhos na semana. */
export function eventColors(event: CalendarEvent) {
  const tone = toneAt(event.tone);
  return event.kind === "evaluation"
    ? { backgroundColor: tone.ink, color: "#FFFFFF" }
    : { backgroundColor: tone.bg, color: tone.ink };
}

export interface PlacedEvent {
  event: CalendarEvent;
  start: number;
  end: number;
  lane: number;
  lanes: number;
}

/** Posiciona os eventos com horário do dia; os que se sobrepõem dividem a largura em raias. */
export function layoutDayEvents(events: CalendarEvent[]): PlacedEvent[] {
  const dayStart = FIRST_HOUR * 60;
  const dayEnd = (LAST_HOUR + 1) * 60;
  const placed = events
    .filter((event) => event.time !== null)
    .map((event) => {
      const start = Math.min(dayEnd - MIN_BLOCK, Math.max(dayStart, timeToMinutes(event.time!)));
      const real = event.endTime ? timeToMinutes(event.endTime) : start + DEFAULT_DURATION;
      return { event, start, end: Math.min(dayEnd, Math.max(real, start + MIN_BLOCK)), lane: 0, lanes: 1 };
    })
    .sort((a, b) => a.start - b.start || b.end - a.end);

  let cluster: PlacedEvent[] = [];
  let clusterEnd = -1;
  const closeCluster = () => {
    const lanes = Math.max(1, ...cluster.map((item) => item.lane + 1));
    for (const item of cluster) item.lanes = lanes;
    cluster = [];
  };
  for (const item of placed) {
    if (item.start >= clusterEnd) {
      closeCluster();
      clusterEnd = item.end;
    }
    const busy = new Set(cluster.filter((other) => other.end > item.start).map((other) => other.lane));
    while (busy.has(item.lane)) item.lane += 1;
    cluster.push(item);
    clusterEnd = Math.max(clusterEnd, item.end);
  }
  closeCluster();
  return placed;
}
