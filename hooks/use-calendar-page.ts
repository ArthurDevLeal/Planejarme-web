"use client";

import { useEffect, useMemo, useOptimistic, useRef, useState, startTransition } from "react";
import { useRouter } from "next/navigation";
import { tasksApi, evaluationsApi, schedulesApi } from "@/api/resources";
import { toast } from "@/components/ui/toast";
import { useCreateEvaluation } from "@/hooks/use-evaluations";
import { useCreateTask, useSetTaskCompletion } from "@/hooks/use-tasks";
import { useSetHistoricalAttendance } from "@/hooks/use-schedules";
import { useUserDashboard } from "@/hooks/use-user";
import { academicDate } from "@/lib/academic-date";
import { addDays, fromKey, groupByDay, toKey } from "@/components/dashboard/tarefas/calendario/utils";
import type { CalendarEvent, CalendarView, SubjectMeta, AbsenceCount } from "@/components/dashboard/tarefas/calendario/types";
import type { Dashboard } from "@/schemas/dashboard/dashboard-schema";
import type { Schedule } from "@/schemas/dashboard/schedule-schema";
import type { Task } from "@/schemas/dashboard/task-schema";
import type { Evaluation } from "@/schemas/dashboard/evaluation-schema";
import type { CalendarEventFormOutput } from "@/schemas/dashboard/forms/event-form-schema";
import type { ScheduleFormValues } from "@/schemas/dashboard/forms/schedule-form-schema";
import type { ScheduleFormExtras } from "@/components/dashboard/new-record/forms/schedule-form";
import { ApiException } from "@/types/api";

const EMPTY: Dashboard = {
  user: { id: "", name: "", email: "", phone: null, course: null, institution: null, passingScore: 7, maxAbsencePct: 25 },
  disciplines: [], tasks: [], inboxItems: [], notifications: [],
  summary: { disciplineCount: 0, totalWorkloadHours: 0, totalAbsences: 0, scheduleCount: 0, materialCount: 0, evaluationCount: 0, pendingTaskCount: 0, unreadNotificationCount: 0 },
};

const BRASILIA = "America/Sao_Paulo";
const PRIORITY_LABEL: Record<string, "Alta" | "Média" | "Baixa"> = { HIGH: "Alta", MEDIUM: "Média", LOW: "Baixa", high: "Alta", medium: "Média", low: "Baixa" };

export interface CalendarPageInitialData { initialData?: Dashboard; initialError?: string; initialDate: string }

function dateParts(value: string) {
  const dateValue = new Date(value);
  const date = new Intl.DateTimeFormat("en-CA", { timeZone: BRASILIA, year: "numeric", month: "2-digit", day: "2-digit" }).format(dateValue);
  const time = new Intl.DateTimeFormat("pt-BR", { timeZone: BRASILIA, hour: "2-digit", minute: "2-digit", hour12: false }).format(dateValue);
  // "Sem horário" é salvo como meia-noite, em UTC ou em Brasília: nunca é um horário de verdade.
  return { date, time: time === "00:00" || /T00:00/.test(value) ? null : time };
}

function toAcademicIso(date: string, time: string) {
  return new Date(`${date}T${time}:00-03:00`).toISOString();
}

function addHoursToTime(startTime: string, durationHours: number) {
  const [hour, minute] = startTime.split(":").map(Number);
  const total = Math.min(23 * 60 + 59, hour * 60 + minute + durationHours * 60);
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

function durationBetween(startTime?: string | null, endTime?: string | null) {
  if (!startTime || !endTime) return 1;
  const [startHour, startMinute] = startTime.split(":").map(Number);
  const [endHour, endMinute] = endTime.split(":").map(Number);
  return Math.max(1, Math.ceil((endHour * 60 + endMinute - startHour * 60 - startMinute) / 60));
}

function limitAgendaDays(days: { date: string; events: CalendarEvent[] }[], expanded: boolean) {
  if (expanded) return days;
  let remaining = 5;
  return days.flatMap((day) => {
    if (remaining <= 0) return [];
    const events = day.events.slice(0, remaining);
    remaining -= events.length;
    return events.length ? [{ ...day, events }] : [];
  });
}

function taskStatus(task: Task, today: string): "pending" | "done" | "late" {
  if (task.status === "COMPLETED") return "done";
  const { date } = dateParts(task.dueDate);
  return date < today ? "late" : "pending";
}

function buildEvents(data: Dashboard, today: string): CalendarEvent[] {
  const events: CalendarEvent[] = [];
  for (const [tone, discipline] of data.disciplines.entries()) {
    for (const schedule of discipline.schedules ?? []) {
      const startKey = schedule.attendanceSince?.slice(0, 10) ?? today;
      const day = fromKey(startKey);
      const end = addDays(day, 15 * 7 - 1);
      while (day <= end) {
        const date = toKey(day);
        if (day.getDay() === schedule.dayOfWeek) {
          events.push({ id: `class-${schedule.id}-${date}`, kind: "class", title: discipline.name, subject: discipline.name, disciplineId: discipline.id, scheduleId: schedule.id, date, time: schedule.startTime ?? null, endTime: schedule.endTime, tone, room: discipline.classroom ?? undefined, professor: discipline.professor ?? undefined });
        }
        day.setDate(day.getDate() + 1);
      }
    }
    for (const evaluation of discipline.evaluations ?? []) {
      const parts = dateParts(evaluation.date);
      events.push({ id: evaluation.id, kind: "evaluation", title: evaluation.title, subject: discipline.name, disciplineId: discipline.id, date: parts.date, time: parts.time, tone, grade: evaluation.score, weight: evaluation.weight, targetAverage: data.user.passingScore });
    }
  }
  for (const task of data.tasks) {
    const parts = dateParts(task.dueDate);
    events.push({ id: task.id, kind: "task", title: task.title, subject: task.discipline?.name ?? "Sem disciplina", disciplineId: task.disciplineId ?? undefined, date: parts.date, time: parts.time, tone: data.disciplines.findIndex((discipline) => discipline.id === task.disciplineId), status: taskStatus(task, today), priority: PRIORITY_LABEL[task.priority] ?? "Média" });
  }
  return events;
}

type Action =
  | { type: "noop" }
  | { type: "task"; task: Partial<Task> & Pick<Task, "id"> }
  | { type: "evaluation"; evaluation: Partial<Evaluation> & Pick<Evaluation, "id"> }
  | { type: "task-status"; id: string; status: string }
  | { type: "task-date"; id: string; dueDate: string }
  | { type: "evaluation-date"; id: string; date: string }
  | { type: "schedule-time"; disciplineId: string; scheduleIds: string[]; startTime: string; endTime: string }
  | { type: "schedule-add"; disciplineId: string; schedules: Schedule[] };

function reducer(state: Dashboard, action: Action): Dashboard {
  if (action.type === "noop") return state;
  if (action.type === "task") return { ...state, tasks: [...state.tasks.filter((item) => item.id !== action.task.id), action.task as Task] };
  if (action.type === "evaluation") {
    return { ...state, disciplines: state.disciplines.map((discipline) => discipline.id === action.evaluation.disciplineId ? { ...discipline, evaluations: [...(discipline.evaluations ?? []).filter((item) => item.id !== action.evaluation.id), action.evaluation as Evaluation] } : discipline) };
  }
  if (action.type === "task-status") return { ...state, tasks: state.tasks.map((task) => task.id === action.id ? { ...task, status: action.status, completedAt: action.status === "COMPLETED" ? new Date().toISOString() : null } : task) };
  if (action.type === "task-date") return { ...state, tasks: state.tasks.map((task) => task.id === action.id ? { ...task, dueDate: action.dueDate } : task) };
  if (action.type === "schedule-time") return { ...state, disciplines: state.disciplines.map((discipline) => discipline.id !== action.disciplineId ? discipline : { ...discipline, schedules: discipline.schedules?.map((schedule) => action.scheduleIds.includes(schedule.id) ? { ...schedule, startTime: action.startTime, endTime: action.endTime } : schedule) }) };
  if (action.type === "schedule-add") return { ...state, disciplines: state.disciplines.map((discipline) => discipline.id !== action.disciplineId ? discipline : { ...discipline, schedules: [...(discipline.schedules ?? []), ...action.schedules] }) };
  return { ...state, disciplines: state.disciplines.map((discipline) => ({ ...discipline, evaluations: discipline.evaluations?.map((evaluation) => evaluation.id === action.id ? { ...evaluation, date: action.date } : evaluation) })) };
}

export function useCalendarPage({ initialData, initialError, initialDate }: CalendarPageInitialData) {
  const router = useRouter();
  const { dashboard, error, refetch, isLoading } = useUserDashboard(initialData?.user.id ?? "me", initialData);
  const base = dashboard ?? initialData ?? EMPTY;
  const [optimistic, dispatch] = useOptimistic(base, reducer);
  const todayKey = optimistic.today ?? initialDate ?? academicDate();
  const [view, setView] = useState<CalendarView>("week");
  const [direction, setDirection] = useState(0);
  const [cursor, setCursor] = useState(() => fromKey(todayKey));
  const [subject, setSubject] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedDay, setSelectedDay] = useState(todayKey);
  const [eventForm, setEventForm] = useState({ open: false, date: todayKey, time: "08:00", kind: "task" as "task" | "evaluation" | "class" });
  const [scheduleEditor, setScheduleEditor] = useState<ScheduleFormExtras | null>(null);
  const [listExpanded, setListExpanded] = useState(false);
  const pending = useRef(new Set<string>());
  const [pendingKeys, setPendingKeys] = useState(new Set<string>());
  const { createTask: saveTask, isCreating: isCreatingTask } = useCreateTask();
  const { createEvaluation: saveEvaluation, isCreating: isCreatingEvaluation } = useCreateEvaluation();
  const { setTaskCompletion } = useSetTaskCompletion();
  const { setHistoricalAttendance } = useSetHistoricalAttendance();

  useEffect(() => { if (error?.status === 401) router.replace("/auth/session-expired"); }, [error, router]);

  const allEvents = useMemo(() => buildEvents(optimistic, todayKey), [optimistic, todayKey]);
  const subjects = useMemo<SubjectMeta[]>(() => optimistic.disciplines.map((discipline) => ({ id: discipline.id, name: discipline.name })), [optimistic.disciplines]);
  const filteredEvents = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("pt-BR");
    return allEvents.filter((event) => (subject === "all" || event.subject === subject) && (!query || event.title.toLocaleLowerCase("pt-BR").includes(query) || event.subject.toLocaleLowerCase("pt-BR").includes(query)));
  }, [allEvents, search, subject]);
  const eventsByDay = useMemo(() => groupByDay(filteredEvents), [filteredEvents]);
  const fullListDays = useMemo(() => Array.from({ length: 30 }, (_, index) => toKey(addDays(cursor, index))).map((date) => ({ date, events: eventsByDay.get(date) ?? [] })).filter((item) => item.events.length > 0), [cursor, eventsByDay]);
  const listDays = useMemo(() => limitAgendaDays(fullListDays, listExpanded), [fullListDays, listExpanded]);
  const listHasMore = fullListDays.reduce((total, day) => total + day.events.length, 0) > 5;
  // Próximas duas semanas de provas e tarefas em aberto; aulas já aparecem na grade.
  const upcoming = useMemo(() => {
    const limit = toKey(addDays(fromKey(todayKey), 14));
    return filteredEvents
      .filter((event) => event.kind !== "class" && event.status !== "done" && event.date >= todayKey && event.date <= limit)
      .sort((a, b) => a.date.localeCompare(b.date) || (a.time ?? "99:99").localeCompare(b.time ?? "99:99"))
      .slice(0, 4);
  }, [filteredEvents, todayKey]);
  const selectedEvent = allEvents.find((event) => event.id === selectedId) ?? null;
  const absences = useMemo<Record<string, AbsenceCount>>(() => Object.fromEntries(optimistic.disciplines.map((discipline) => [discipline.name, { used: discipline.absences, max: Math.floor(discipline.workloadHours * (optimistic.user.maxAbsencePct / 100)) }])), [optimistic.disciplines, optimistic.user.maxAbsencePct]);

  function shift(step: 1 | -1) {
    setDirection(step);
    setCursor((value) => view === "month" ? new Date(value.getFullYear(), value.getMonth() + step, 1) : addDays(value, step * (view === "week" ? 7 : 30)));
    // No celular a semana mostra só o dia selecionado: ele acompanha a navegação.
    if (view === "week") setSelectedDay((value) => toKey(addDays(fromKey(value), step * 7)));
  }
  function goToDay(date: string) {
    setDirection(date < selectedDay ? -1 : 1);
    setCursor(fromKey(date));
    setSelectedDay(date);
  }
  function onToday() { goToDay(todayKey); }

  function perform(key: string, update: Action, save: () => Promise<unknown>, success: string): Promise<boolean> {
    if (pending.current.has(key)) return Promise.resolve(false);
    pending.current.add(key); setPendingKeys(new Set(pending.current));
    return new Promise((resolve) => startTransition(async () => {
      dispatch(update);
      let completed = false;
      try { await save(); await refetch(); toast.add({ type: "success", title: success }); completed = true; }
      catch (failure) { toast.add({ type: "error", title: "Não foi possível salvar", description: failure instanceof ApiException ? failure.message : "A alteração foi desfeita." }); if (failure instanceof ApiException && failure.status === 401) router.replace("/auth/session-expired"); }
      finally { pending.current.delete(key); setPendingKeys(new Set(pending.current)); resolve(completed); }
    }));
  }

  function toggleTask(id: string) {
    const current = optimistic.tasks.find((task) => task.id === id); if (!current) return;
    const completed = current.status !== "COMPLETED";
    perform(id, { type: "task-status", id, status: completed ? "COMPLETED" : "PENDING" }, () => setTaskCompletion({ id, completed }), completed ? "Tarefa concluída!" : "Tarefa reaberta!");
  }

  function moveEvent(id: string, date: string, hour?: number) {
    const event = allEvents.find((item) => item.id === id); if (!event || event.kind === "class") return;
    const time = hour == null ? event.time : `${String(hour).padStart(2, "0")}:${event.time?.slice(3, 5) ?? "00"}`;
    const iso = time ? toAcademicIso(date, time) : `${date}T00:00:00-03:00`;
    if (event.kind === "task") perform(id, { type: "task-date", id, dueDate: iso }, () => tasksApi.update(id, { dueDate: iso }), "Tarefa reagendada!");
    else perform(id, { type: "evaluation-date", id, date: iso }, () => evaluationsApi.update(id, { date: iso }), "Avaliação reagendada!");
    setSelectedDay(date);
  }

  function registerAbsence(event: CalendarEvent) {
    if (!event.scheduleId || event.date > todayKey) return;
    perform(`${event.scheduleId}:${event.date}`, { type: "noop" }, () => setHistoricalAttendance({ id: event.scheduleId!, date: event.date, attended: false }), "Falta registrada!");
  }

  function openEventForm(kind: "task" | "evaluation" | "class", date: string, time: string) { if (kind === "class") { openScheduleCreateForm(date, time); return; } setEventForm({ open: true, kind, date, time }); }

  function openScheduleForm(event: CalendarEvent) {
    if (!event.scheduleId || !event.disciplineId) return;
    const discipline = optimistic.disciplines.find((item) => item.id === event.disciplineId);
    const schedule = discipline?.schedules?.find((item) => item.id === event.scheduleId);
    if (!discipline || !schedule) return;
    const defaults = { mode: "edit" as const, disciplineId: discipline.id, scheduleId: schedule.id, days: [schedule.dayOfWeek], startTime: schedule.startTime ?? "08:00", durationHours: durationBetween(schedule.startTime, schedule.endTime), applyAllDays: true };
    setScheduleEditor({ defaults, onSubmit: updateSchedule });
  }

  function openScheduleCreateForm(date: string, time: string) {
    setScheduleEditor({ defaults: { mode: "create", disciplineId: optimistic.disciplines[0]?.id ?? "", days: [fromKey(date).getDay()], startTime: time, durationHours: 1, applyAllDays: false }, onSubmit: createSchedule });
  }

  function updateSchedule(values: ScheduleFormValues) {
    const discipline = optimistic.disciplines.find((item) => item.id === values.disciplineId);
    const schedules = discipline?.schedules ?? [];
    if (!values.scheduleId) return Promise.resolve(false);
    const scheduleId = values.scheduleId;
    const scheduleIds = values.applyAllDays ? schedules.map((schedule) => schedule.id) : [scheduleId];
    const endTime = addHoursToTime(values.startTime, values.durationHours);
    return perform(`schedule:${values.disciplineId}:${values.applyAllDays ? "all" : scheduleId}`, { type: "schedule-time", disciplineId: values.disciplineId, scheduleIds, startTime: values.startTime, endTime }, () => values.applyAllDays ? schedulesApi.updateSeries(scheduleId, { startTime: values.startTime, endTime }).then(() => undefined) : schedulesApi.update(scheduleId, { startTime: values.startTime, endTime }).then(() => undefined), values.applyAllDays ? "Horário aplicado a todos os dias!" : "Horário da aula atualizado!");
  }

  function createSchedule(values: ScheduleFormValues) {
    const discipline = optimistic.disciplines.find((item) => item.id === values.disciplineId);
    if (!discipline) return Promise.resolve(false);
    const existingDays = new Set((discipline.schedules ?? []).map((schedule) => schedule.dayOfWeek));
    const days = values.days.filter((day) => !existingDays.has(day));
    if (!days.length) {
      toast.add({ type: "error", title: "Aula já cadastrada", description: "Escolha um dia que ainda não tenha aula nesta disciplina." });
      return Promise.resolve(false);
    }
    const endTime = addHoursToTime(values.startTime, values.durationHours);
    const provisional = days.map((dayOfWeek) => ({ id: `pending-${crypto.randomUUID()}`, dayOfWeek, startTime: values.startTime, endTime, disciplineId: discipline.id, attendanceSince: todayKey } as Schedule));
    return perform(`create-schedule:${discipline.id}`, { type: "schedule-add", disciplineId: discipline.id, schedules: provisional }, () => Promise.all(days.map((dayOfWeek) => schedulesApi.create({ dayOfWeek, startTime: values.startTime, endTime, disciplineId: discipline.id }))).then(() => undefined), "Aula criada!");
  }

  function onEventAction(action: "edit-evaluation" | "add-grade" | "materials" | "open-attachment", event: CalendarEvent) {
    if (action === "materials") {
      router.push(`/dashboard/arquivos${event.disciplineId ? `?disciplina=${encodeURIComponent(event.disciplineId)}` : ""}`);
      return;
    }
    toast.add({ type: "info", title: "Ação pendente", description: action === "edit-evaluation" ? "A edição da avaliação será integrada quando houver um formulário de edição." : action === "add-grade" ? "O lançamento de nota será integrado quando houver um formulário próprio." : "Este anexo ainda não está disponível." });
  }

  async function createCalendarEvent(values: CalendarEventFormOutput) {
    const iso = toAcademicIso(values.date, values.time);
    if (values.kind === "task") {
      const input = { title: values.title, disciplineId: values.disciplineId, dueDate: iso, priority: values.priority.toUpperCase(), status: "PENDING", userId: optimistic.user.id };
      const id = `pending-${crypto.randomUUID()}`;
      const discipline = optimistic.disciplines.find((item) => item.id === values.disciplineId);
      const task = { ...input, id, disciplineId: values.disciplineId, discipline: discipline ? { id: discipline.id, name: discipline.name } : null, completedAt: null, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() } as Task;
      perform(`create-${id}`, { type: "task", task }, async () => { await saveTask(input); }, "Tarefa criada!");
      return true;
    }
    const id = `pending-${crypto.randomUUID()}`;
    const evaluation = { id, title: values.title, disciplineId: values.disciplineId, date: iso, weight: 1, score: null, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() } as Evaluation;
    perform("create-evaluation", { type: "evaluation", evaluation }, () => saveEvaluation({ title: values.title, disciplineId: values.disciplineId, date: iso, weight: 1 }), "Avaliação criada!");
    return true;
  }

  const recordIntegration = { isSaving: isCreatingTask || isCreatingEvaluation || pendingKeys.size > 0, createTask: async () => false, createEvaluation: async () => false, createDiscipline: async () => false, createCalendarEvent, updateSchedule };
  function addEvent(event: CalendarEvent) { setSelectedId(event.id); setSelectedDay(event.date); }
  const errorMessage = error?.message ?? initialError ?? null;
  const state = { error: errorMessage, isLoading: !base.user.id && isLoading, isEmpty: Boolean(base.user.id) && allEvents.length === 0, emptyMessage: "Nenhum evento encontrado." };
  return { today: fromKey(todayKey), subjects, view, cursor, subject, search, selectedId, selectedDay, selectedEvent, absences, eventsByDay, listDays, listHasMore, listExpanded, setListExpanded, upcoming, direction, goToDay, eventForm, setEventForm, scheduleEditor, setScheduleEditor, setView, setSubject, setSearch, setSelectedId, setSelectedDay, shift, toggleTask, registerAbsence, openEventForm, openScheduleForm, openScheduleCreateForm, addEvent, moveEvent, onEventAction, onToday, recordIntegration, state, error: errorMessage, pendingKeys };
}
