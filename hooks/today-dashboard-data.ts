import type { AssignmentGroup } from "@/components/dashboard/visao-hoje/assignments-card";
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

export function todayView(data: Dashboard, today: string) {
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
  const isThisWeek = (value: string) => {
    const date = academicDate(new Date(value));
    return date >= weekStart && date < weekEnd;
  };
  const evaluations = data.disciplines.flatMap((discipline) =>
    (discipline.evaluations ?? []).map((item) => ({ ...item, disciplineName: discipline.name })),
  );
  const deliveries =
    data.tasks.filter((task) => task.status !== "COMPLETED" && isThisWeek(task.dueDate)).length +
    evaluations.filter((item) => item.score === null && isThisWeek(item.date)).length;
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
        detail:
          task.discipline?.name ??
          data.disciplines.find((item) => item.id === task.disciplineId)?.name ??
          "Sem disciplina",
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
  const inboxFiles = (data.inboxItems ?? []).map((item) => ({
    id: item.id,
    name: item.title || item.content || "Item da caixa de entrada",
  }));
  return {
    classes,
    subjects,
    groups,
    inboxFiles,
    message: `Você tem ${deliveries} ${deliveries === 1 ? "entrega ou avaliação pendente" : "entregas e avaliações pendentes"} para esta semana e ${classes.length} ${classes.length === 1 ? "aula" : "aulas"} hoje.`,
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
