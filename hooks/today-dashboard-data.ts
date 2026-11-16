import type { Assignment, AssignmentGroup, WeekDay } from "@/components/dashboard/visao-hoje/today-card";
import { VERDICT_SEVERITY } from "@/lib/approval";
import { severity, VERDICT_LABEL, verdictTone } from "@/lib/verdict";
import type { Verdict } from "@/components/dashboard/visao-hoje/verdict";
import { calculateAbsenceLimit, calculateAbsenceRisk } from "@/lib/absence-rules";
import { academicDate, shiftDate, weekday } from "@/lib/academic-date";
import type { Dashboard } from "@/schemas/dashboard/dashboard-schema";
import type { Discipline } from "@/schemas/dashboard/discipline-schema";
import type { Evaluation } from "@/schemas/dashboard/evaluation-schema";
import type { Task } from "@/schemas/dashboard/task-schema";

export function disciplineAverage(discipline: Discipline): number | null {
  // A API já calcula com a regra da disciplina e sem a prova final.
  if (discipline.status) return discipline.status.average;
  const graded = (discipline.evaluations ?? []).filter((item) => item.score !== null);
  if (!graded.length) return null;
  if (discipline.gradingSystem === "ARITHMETIC")
    return graded.reduce((total, item) => total + item.score!, 0) / graded.length;
  const weight = graded.reduce((total, item) => total + item.weight, 0);
  return weight > 0 ? graded.reduce((total, item) => total + item.score! * item.weight, 0) / weight : null;
}

const WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const WEEKDAY_NAMES = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
const CALENDAR = "/dashboard/tarefas/calendario";
const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;
const shortDate = (date: string) => date.slice(5).split("-").reverse().join("/");
const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);

function classesOn(data: Dashboard, day: string) {
  return data.disciplines
    .flatMap((discipline) =>
      (discipline.schedules ?? [])
        .filter((schedule) => schedule.dayOfWeek === weekday(day))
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
          startPending: schedule.startTime === null,
        })),
    )
    .sort((a, b) => a.time.localeCompare(b.time) || a.subject.localeCompare(b.subject, "pt-BR"));
}

function nextClassPhrase(today: string, day: WeekDay) {
  const index = weekday(day.date);
  const when = daysBetween(today, day.date) === 1
    ? "amanhã"
    : `${index === 0 || index === 6 ? "no" : "na"} ${WEEKDAY_NAMES[index].toLowerCase()}`;
  const [first] = day.classes;
  return `Próxima aula ${when}${first.startPending ? "" : ` às ${first.time}`}.`;
}

function scheduleVerdict(data: Dashboard, today: string, week: WeekDay[]): Verdict {
  const all = week.flatMap((day) => day.classes);
  if (!all.length)
    return data.disciplines.length
      ? { tone: "todo", title: "Monte sua grade", description: "Defina os dias das aulas para ver sua semana aqui.", action: { label: "Definir horários", href: CALENDAR } }
      : { tone: "todo", title: "Monte sua grade", description: "Adicione uma disciplina para ver sua semana aqui.", action: { label: "Adicionar disciplina", record: "discipline" } };

  const pending = all.filter((item) => item.timePending);
  const pendingNote = pending.length === 1
    ? `${pending[0].subject} está sem horário.`
    : pending.length > 1 ? `${pending.length} aulas estão sem horário.` : "";
  const action = pending.length ? { label: "Definir horário", href: CALENDAR } : undefined;
  const todayClasses = week[0].classes;
  const describe = (text: string) => [text, pendingNote].filter(Boolean).join(" ");

  if (todayClasses.length) {
    const unmarked = todayClasses.some((item) => !item.attended);
    return {
      tone: unmarked || pending.length ? "todo" : "ok",
      title: plural(todayClasses.length, "aula hoje", "aulas hoje"),
      description: describe(unmarked ? "Marque a presença para não contar falta." : "Presença em dia."),
      action,
    };
  }
  const next = week.find((day) => day.classes.length);
  return {
    tone: pending.length ? "todo" : "ok",
    title: "Dia livre",
    description: describe(next ? nextClassPhrase(today, next) : ""),
    action,
  };
}

function subjectVerdict(data: Dashboard, today: string, subjects: { id: string; name: string; average: number | null }[]): Verdict {
  if (!data.disciplines.length)
    return { tone: "todo", title: "Nenhuma disciplina ainda", description: "Adicione a primeira para acompanhar notas e faltas.", action: { label: "Adicionar disciplina", record: "discipline" } };

  // Com a situação da API, a pior disciplina manda (mesma conta dos cards e dos avisos).
  const worst = [...data.disciplines].sort((a, b) => severity(b.status) - severity(a.status))[0];
  if (worst?.status && severity(worst.status) >= VERDICT_SEVERITY.ATTENTION) {
    const others = data.disciplines.filter((item) => item.id !== worst.id && severity(item.status) >= VERDICT_SEVERITY.ATTENTION).length;
    return {
      tone: verdictTone(worst.status.verdict) === "alert" ? "alert" : "todo",
      title: `${worst.name}: ${VERDICT_LABEL[worst.status.verdict].toLowerCase()}`,
      description: `${worst.status.reason}${others ? ` E mais ${plural(others, "disciplina pede", "disciplinas pedem")} atenção.` : ""}`,
      action: { label: "Ver disciplina", href: `/dashboard/disciplinas/${encodeURIComponent(worst.id)}` },
    };
  }

  const risks = data.disciplines
    .map((discipline) => {
      const limit = calculateAbsenceLimit(discipline.workloadHours, data.user.maxAbsencePct);
      return { discipline, limit, status: calculateAbsenceRisk(discipline.absences, limit).status };
    })
    .filter((item) => item.status !== "normal")
    .sort((a, b) => (a.status === "critical" ? 0 : 1) - (b.status === "critical" ? 0 : 1));
  if (risks[0]) {
    const { discipline, limit, status } = risks[0];
    return {
      tone: "alert",
      title: status === "critical" ? "Faltas acima do limite" : "Faltas perto do limite",
      description: `${discipline.name}: ${discipline.absences} de ${plural(limit, "falta permitida", "faltas permitidas")}.`,
      action: { label: "Ver faltas", href: `/dashboard/faltas?disciplineId=${encodeURIComponent(discipline.id)}` },
    };
  }

  const passing = data.user.passingScore ?? 7;
  const format = (value: number) => value.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const low = subjects.find((item) => item.average !== null && item.average < passing);
  if (low)
    return {
      tone: "alert",
      title: `Média abaixo de ${format(passing)}`,
      description: `${low.name} está com ${format(low.average!)}.`,
      action: { label: "Ver quanto falta", href: `/dashboard/calculadora-media?disciplineId=${encodeURIComponent(low.id)}` },
    };

  const ungraded = data.disciplines.flatMap((discipline) =>
    (discipline.evaluations ?? [])
      .filter((item) => item.score === null && academicDate(new Date(item.date)) < today)
      .map(() => discipline.id),
  );
  if (ungraded.length)
    return {
      tone: "todo",
      title: plural(ungraded.length, "avaliação sem nota", "avaliações sem nota"),
      description: "A data já passou. Lance a nota para atualizar sua média.",
      action: { label: "Lançar nota", href: `/dashboard/calculadora-media?disciplineId=${encodeURIComponent(ungraded[0])}` },
    };
  if (subjects.every((item) => item.average === null))
    return { tone: "todo", title: "Nenhuma nota lançada", description: "Lance a primeira para saber quanto falta para passar.", action: { label: "Lançar nota", record: "evaluation" } };
  return { tone: "ok", title: "Tudo sob controle", description: "Notas e faltas dentro do esperado." };
}

export function todayView(data: Dashboard, today: string) {
  const disciplineName = (task: Dashboard["tasks"][number]) =>
    task.discipline?.name ??
    data.disciplines.find((item) => item.id === task.disciplineId)?.name ??
    "Sem disciplina";
  const week: WeekDay[] = Array.from({ length: 7 }, (_, offset) => {
    const day = shiftDate(today, offset);
    return {
      date: day,
      label: offset === 0 ? "Hoje" : WEEKDAYS[weekday(day)],
      heading: `${offset === 0 ? "Hoje" : offset === 1 ? "Amanhã" : WEEKDAY_NAMES[weekday(day)]}, ${shortDate(day)}`,
      dayNumber: Number(day.slice(8)),
      classes: classesOn(data, day),
    };
  });
  const classes = week[0].classes;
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
  const nextDelivery = [
    ...data.tasks
      .filter((task) => task.status !== "COMPLETED")
      .map((task) => ({ title: task.title, date: academicDate(new Date(task.dueDate)), discipline: disciplineName(task) })),
    ...evaluations
      .filter((item) => item.score === null)
      .map((item) => ({ title: item.title, date: academicDate(new Date(item.date)), discipline: item.disciplineName })),
  ]
    .filter((item) => item.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))[0];
  const taskVerdict: Verdict = nextDelivery
    ? {
        tone: "ok",
        title: "Sem prazos por perto",
        description: `Próxima entrega: ${nextDelivery.title} (${nextDelivery.discipline}), em ${plural(daysBetween(today, nextDelivery.date), "dia", "dias")}.`,
      }
    : {
        tone: "ok",
        title: "Nenhuma entrega à vista",
        description: "Anotou algo na aula? Registre antes que esqueça.",
        action: { label: "Criar tarefa", record: "task" },
      };
  return {
    classes,
    week,
    scheduleVerdict: scheduleVerdict(data, today, week),
    overdue,
    subjects,
    subjectVerdict: subjectVerdict(data, today, subjects),
    groups,
    taskVerdict,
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
