"use client";
import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { INITIAL_ABSENCES, MOCK_EVENTS, SUBJECTS } from "./mock-data";
import type {
  AbsenceCount,
  CalendarEvent,
  CalendarView,
  EventKind,
} from "./types";
import { addDays, groupByDay, toKey } from "./utils";
const NOW = new Date(2026, 8, 18, 12, 0);
const resolveStatus = (date: string, time: string) =>
  new Date(`${date}T${time}`) < NOW ? "late" : "pending";
interface EventFormState {
  open: boolean;
  date: string;
  time: string;
  kind: EventKind;
}
function useCalendarState() {
  const [events, setEvents] = useState<CalendarEvent[]>(MOCK_EVENTS);
  const [absences, setAbsences] =
    useState<Record<string, AbsenceCount>>(INITIAL_ABSENCES);
  const [view, setView] = useState<CalendarView>("month");
  const [cursor, setCursor] = useState(NOW);
  const [subject, setSubject] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>("eval-p1-calc");
  const [selectedDay, setSelectedDay] = useState(toKey(NOW));

  const [eventForm, setEventForm] = useState<EventFormState>({
    open: false,
    date: toKey(NOW),
    time: "08:00",
    kind: "task",
  });

  const visibleEvents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter(
      (e) =>
        (subject === "all" || e.subject === subject) &&
        (!q ||
          e.title.toLowerCase().includes(q) ||
          e.subject.toLowerCase().includes(q)),
    );
  }, [events, subject, search]);

  const eventsByDay = useMemo(() => groupByDay(visibleEvents), [visibleEvents]);

  const listDays = useMemo(
    () =>
      Array.from({ length: 30 }, (_, i) => toKey(addDays(cursor, i)))
        .map((date) => ({ date, events: eventsByDay.get(date) ?? [] }))
        .filter((d) => d.events.length > 0),
    [cursor, eventsByDay],
  );

  const selectedEvent = events.find((e) => e.id === selectedId) ?? null;

  function shift(direction: 1 | -1) {
    setCursor((c) =>
      view === "month"
        ? new Date(c.getFullYear(), c.getMonth() + direction, 1)
        : addDays(c, direction * (view === "week" ? 7 : 30)),
    );
  }

  function toggleTask(id: string) {
    setEvents((prev) =>
      prev.map((e) => {
        if (e.id !== id || e.kind !== "task") return e;
        if (e.status !== "done") return { ...e, status: "done" };
        return { ...e, status: resolveStatus(e.date, e.time) };
      }),
    );
  }

  function registerAbsence(name: string) {
    setAbsences((prev) => {
      const current = prev[name];
      if (!current || current.used >= current.max) return prev;
      return { ...prev, [name]: { ...current, used: current.used + 1 } };
    });
  }

  /** Abre o formulário já preenchido com a data/hora (ex.: da célula clicada com o botão direito). */
  function openEventForm(kind: EventKind, date: string, time: string) {
    setEventForm({ open: true, kind, date, time });
  }

  function addEvent(event: CalendarEvent) {
    const next: CalendarEvent =
      event.kind === "task"
        ? { ...event, status: resolveStatus(event.date, event.time) }
        : event;
    setEvents((prev) => [...prev, next]);
    setSelectedId(next.id);
    setSelectedDay(next.date);
  }

  /** Arrastar e soltar: muda a data (mês) ou data + hora (semana). Aulas são fixas. */
  function moveEvent(id: string, date: string, hour?: number) {
    setEvents((prev) =>
      prev.map((e) => {
        if (e.id !== id || e.kind === "class") return e;
        const time =
          hour == null
            ? e.time
            : `${String(hour).padStart(2, "0")}:${e.time.slice(3, 5)}`;
        if (date === e.date && time === e.time) return e;
        const moved = { ...e, date, time };
        if (e.kind === "task" && e.status !== "done")
          moved.status = resolveStatus(date, time);
        return moved;
      }),
    );
    setSelectedId(id);
    setSelectedDay(date);
  }

  return {
    today: NOW,
    subjects: SUBJECTS,
    view,
    cursor,
    subject,
    search,
    selectedId,
    selectedDay,
    selectedEvent,
    absences,
    eventsByDay,
    listDays,
    eventForm,
    setEventForm,
    setView,
    setSubject,
    setSearch,
    setSelectedId,
    setSelectedDay,
    shift,
    toggleTask,
    registerAbsence,
    openEventForm,
    addEvent,
    moveEvent,
    onToday: () => {
      setCursor(NOW);
      setSelectedDay(toKey(NOW));
    },
  };
}
const CalendarContext = createContext<ReturnType<
  typeof useCalendarState
> | null>(null);
export function CalendarioRoot({ children }: { children: ReactNode }) {
  const value = useCalendarState();
  return (
    <CalendarContext.Provider value={value}>
      {children}
    </CalendarContext.Provider>
  );
}
export function useCalendar() {
  const context = useContext(CalendarContext);
  if (!context)
    throw new Error(
      "Os componentes do calendário devem estar dentro de Calendario.Root.",
    );
  return context;
}
