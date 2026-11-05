import type { Assignment, AssignmentGroup } from "@/components/dashboard/visao-hoje/today-card";
import { academicDate, shiftDate, weekday } from "@/lib/academic-date";
import type { Dashboard } from "@/schemas/dashboard/dashboard-schema";
import type { Discipline } from "@/schemas/dashboard/discipline-schema";
import type { Evaluation } from "@/schemas/dashboard/evaluation-schema";
import type { Task } from "@/schemas/dashboard/task-schema";

export function disciplineAverage(discipline: Discipline): number | null {
  const graded = (discipline.evaluations ?? []).filter((item) => item.score !== null);
  if (!graded.length) return null;
  if (discipline.gradingSystem === "ARITHMETIC")
    return graded.reduce((total, item) => total + item.score!, 0) / graded.length;
  const weight = graded.reduce((total, item) => total + item.weight, 0);
  return weight > 0 ? graded.reduce((total, item) => total + item.score! * item.weight, 0) / weight : null;
}

const WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

// Primeira aula depois de hoje, em até uma semana: "Ter 19:00 · Algoritmos · Sala X".
export function nextClass(data: Dashboard, today: string): string | null {
  for (let offset = 1; offset <= 7; offset++) {
    const day = shiftDate(today, offset);
    const next = data.disciplines
      .flatMap((discipline) =>
        (discipline.schedules ?? [])
          .filter((schedule) => schedule.dayOfWeek === weekday(day))
          .map((schedule) => ({ schedule, discipline })),
      )
      .sort((a, b) => (a.schedule.startTime ?? "99").localeCompare(b.schedule.startTime ?? "99"))[0];
    if (next)
      return [
        [offset === 1 ? "Amanhã" : WEEKDAYS[weekday(day)], next.schedule.startTime].filter(Boolean).join(" "),
        next.discipline.name,
        next.discipline.classroom && `Sala ${next.discipline.classroom}`,
      ]
        .filter(Boolean)
        .join(" · ");
  }
  return null;
}

export function todayView(data: Dashboard, today: string) {
  const disciplineName = (task: Dashboard["tasks"][number]) =>
    task.discipline?.name ??
    data.disciplines.find((item) => item.id === task.disciplineId)?.name ??
    "Sem disciplina";
  const classes = data.disciplines
    .flatMap((discipline) =>
      (discipline.schedules ?? [])
        .filter((schedule) => schedule.dayOfWeek === weekday(today))
        .map((schedule) => ({
          id: schedule.id,
          time: schedule.startTime ?? "00:00",
          subject: discipline.name,
          detail: [
            schedule.endTime && `Até ${schedule.endTime}`,
            discipline.classroom && `Sala ${discipline.classroom}`,
          ]
            .filter(Boolean)
            .join(" • "),
          attended: schedule.attended ?? false,
          timePending: schedule.startTime === null || schedule.endTime === null,
        })),
    )
    .sort((a, b) => a.time.localeCompare(b.time) || a.subject.localeCompare(b.subject, "pt-BR"));
  const subjects = data.disciplines
    .map((discipline) => ({
      id: discipline.id,
      name: discipline.name,
      average: disciplineAverage(discipline),
      absences: discipline.absences,
    }))
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  const weekStart = shiftDate(today, -weekday(today));
  const weekEnd = shiftDate(weekStart, 7);
  // De hoje até sábado: o que já venceu entra em "atrasadas", não aqui.
  const isRestOfWeek = (value: string) => {
    const date = academicDate(new Date(value));
    return date >= today && date < weekEnd;
  };
  const evaluations = data.disciplines.flatMap((discipline) =>
    (discipline.evaluations ?? []).map((item) => ({ ...item, disciplineName: discipline.name })),
  );
  const deliveries =
    data.tasks.filter((task) => task.status !== "COMPLETED" && isRestOfWeek(task.dueDate)).length +
    evaluations.filter((item) => item.score === null && isRestOfWeek(item.date)).length;
  const overdue: Assignment[] = data.tasks
    .filter((task) => task.status !== "COMPLETED" && academicDate(new Date(task.dueDate)) < today)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .map((task) => ({
      id: task.id,
      kind: "task",
      title: task.title,
      done: false,
      detail: `${disciplineName(task)} · Venceu em ${academicDate(new Date(task.dueDate)).slice(5).split("-").reverse().join("/")}`,
    }));
  const summary = [
    overdue.length && plural(overdue.length, "tarefa atrasada", "tarefas atrasadas"),
    deliveries && `${plural(deliveries, "entrega ou avaliação", "entregas e avaliações")} nesta semana`,
    classes.length && `${plural(classes.length, "aula", "aulas")} hoje`,
  ].filter((part): part is string => Boolean(part));
  const groups: AssignmentGroup[] = Array.from({ length: 3 }, (_, index) => {
    const date = shiftDate(today, index);
    const tasks = data.tasks
      .filter((task) => academicDate(new Date(task.dueDate)) === date)
      .map((task) => ({
        id: task.id,
        kind: "task" as const,
        title: task.title,
        done: task.status === "COMPLETED",
        due: task.dueDate,
        detail: disciplineName(task),
      }));
    const assessments = evaluations
      .filter((item) => academicDate(new Date(item.date)) === date)
      .map((item) => ({
        id: item.id,
        kind: "evaluation" as const,
        title: item.title,
        due: item.date,
        detail: `Avaliação • ${item.disciplineName}`,
      }));
    const items = [...tasks, ...assessments].sort(
      (a, b) => a.due.localeCompare(b.due) || a.title.localeCompare(b.title, "pt-BR"),
    );
    return {
      id: date,
      dueDate: date.split("-").reverse().join("/"),
      total: items.length,
      items: items.slice(0, 4),
    };
  }).filter((group) => group.total > 0);
  return {
    classes,
    nextClass: classes.length ? null : nextClass(data, today),
    overdue,
    subjects,
    groups,
    // Só cita o que existe; zeros já aparecem no card "Hoje".
    message: summary.length
      ? `Você tem ${new Intl.ListFormat("pt-BR", { type: "conjunction" }).format(summary)}.`
      : "Tudo em dia por aqui.",
  };
}

export type DashboardUpdate = (data: Dashboard) => Dashboard;
export function taskStatus(id: string, completed: boolean): DashboardUpdate {
  return (data) => ({
    ...data,
    tasks: data.tasks.map((task) =>
      task.id === id
        ? {
            ...task,
            status: completed ? "COMPLETED" : "PENDING",
            completedAt: completed ? (task.completedAt ?? task.updatedAt) : null,
          }
        : task,
    ),
  });
}
export function presence(id: string, attended: boolean): DashboardUpdate {
  return (data) => ({
    ...data,
    disciplines: data.disciplines.map((discipline) => {
      const schedule = discipline.schedules?.find((item) => item.id === id);
      if (!schedule || Boolean(schedule.attended) === attended) return discipline;
      return {
        ...discipline,
        absences: Math.max(0, discipline.absences + (attended ? -1 : 1)),
        schedules: discipline.schedules?.map((item) => (item.id === id ? { ...item, attended } : item)),
      };
    }),
  });
}
export function putTask(task: Task, replaceId = task.id): DashboardUpdate {
  return (data) => ({
    ...data,
    tasks: [...data.tasks.filter((item) => item.id !== replaceId && item.id !== task.id), task],
  });
}
export function putDiscipline(
  discipline: Discipline,
  today: string,
  replaceId = discipline.id,
): DashboardUpdate {
  return (data) => ({
    ...data,
    disciplines: [
      ...data.disciplines.filter((item) => item.id !== replaceId && item.id !== discipline.id),
      {
        ...discipline,
        absences:
          discipline.absences +
          (discipline.schedules ?? []).filter((item) => item.dayOfWeek === weekday(today) && !item.attended)
            .length,
      },
    ],
  });
}
export function putEvaluation(evaluation: Evaluation, replaceId = evaluation.id): DashboardUpdate {
  return (data) => ({
    ...data,
    disciplines: data.disciplines.map((discipline) =>
      discipline.id !== evaluation.disciplineId
        ? discipline
        : {
            ...discipline,
            evaluations: [
              ...(discipline.evaluations ?? []).filter(
                (item) => item.id !== replaceId && item.id !== evaluation.id,
              ),
              evaluation,
            ],
          },
    ),
  });
}
