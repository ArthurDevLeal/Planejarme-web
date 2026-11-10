import type { StatisticsPeriod, StatisticsSubject } from "./data";
export const number = (value: number, decimals = 1) =>
  value.toLocaleString("pt-BR", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
export const percent = (value: number | null) =>
  value === null ? "Sem dados" : `${number(value)}%`;
const ratio = (numerator: number, denominator: number) =>
  denominator > 0 ? (numerator / denominator) * 100 : null;
export const absenceUse = (s: StatisticsSubject) =>
  ratio(s.absenceHours, s.absenceLimit);
export const absenceStatus = (s: StatisticsSubject) => {
  const value = absenceUse(s);
  return value === null
    ? "Sem dados"
    : value >= 90
      ? "Crítico"
      : value >= 60
        ? "Atenção"
        : "Seguro";
};
export const subjectStatus = (s: StatisticsSubject) =>
  s.approval === "Matematicamente reprovado" || absenceStatus(s) === "Crítico"
    ? "Crítico"
    : s.approval === "Já aprovado" && absenceStatus(s) === "Seguro"
      ? "Seguro"
      : "Atenção";
export function summarize(period: StatisticsPeriod) {
  const graded = period.subjects.filter(
    (s) => s.average !== null && s.hours > 0,
  );
  const gradedHours = graded.reduce((sum, s) => sum + s.hours, 0);
  const hours = period.subjects.reduce((sum, s) => sum + s.hours, 0);
  const absences = period.subjects.reduce((sum, s) => sum + s.absenceHours, 0);
  const limit = period.subjects.reduce((sum, s) => sum + s.absenceLimit, 0);
  const safe = period.subjects.filter(
    (s) => subjectStatus(s) === "Seguro",
  ).length;
  const critical = period.subjects.filter(
    (s) => subjectStatus(s) === "Crítico",
  ).length;
  return {
    cr: gradedHours
      ? graded.reduce((sum, s) => sum + s.average! * s.hours, 0) / gradedHours
      : null,
    frequency: hours ? (1 - absences / hours) * 100 : null,
    hours,
    absences,
    limit,
    safe,
    critical,
    attention: period.subjects.length - safe - critical,
    total: period.subjects.length,
    safePercent: ratio(safe, period.subjects.length),
    punctuality: ratio(
      period.deliveries.onTime,
      period.deliveries.onTime + period.deliveries.late,
    ),
  };
}
export function insights(period: StatisticsPeriod) {
  const messages: { kind: "warning" | "success"; text: string }[] = [];
  for (const subject of period.subjects) {
    const used = absenceUse(subject);
    if (used !== null && used >= 90)
      messages.push({
        kind: "warning",
        text: `${subject.name} consumiu ${percent(used)} do limite de faltas (${number(subject.absenceHours)}h de ${number(subject.absenceLimit)}h). Evite novas faltas.`,
      });
  }
  const approved = period.subjects.filter((s) => s.approval === "Já aprovado");
  if (approved.length)
    messages.push({
      kind: "success",
      text: `Aprovação por nota já garantida: ${approved.map((s) => s.name).join(", ")}. A frequência deve ser acompanhada separadamente.`,
    });
  const { previousWeek, currentWeek } = period.deliveries;
  const previous = ratio(
    previousWeek.late,
    previousWeek.onTime + previousWeek.late,
  );
  const current = ratio(
    currentWeek.late,
    currentWeek.onTime + currentWeek.late,
  );
  if (previous !== null && current !== null && current > previous)
    messages.push({
      kind: "warning",
      text: `A proporção de entregas atrasadas aumentou de ${percent(previous)} para ${percent(current)} em relação à semana anterior. Revise os próximos prazos.`,
    });
  return messages;
}
export function evolution(period: StatisticsPeriod) {
  const dates = [
    ...new Set(
      period.subjects.flatMap((s) => s.assessments.map((a) => a.date)),
    ),
  ].sort();
  return dates.map((date) => ({
    date,
    label:
      period.subjects
        .flatMap((s) => s.assessments)
        .find((a) => a.date === date)?.label ?? date,
    grades: period.subjects.map(
      (s) => s.assessments.find((a) => a.date === date)?.grade ?? null,
    ),
  }));
}
/** Só disciplinas com média: sem nota não há barra. Da maior para a menor. */
export function averageBars(period: StatisticsPeriod) {
  return period.subjects
    .filter((s) => s.average !== null)
    .map((s) => ({ id: s.id, name: s.name, average: s.average as number }))
    .sort((a, b) => b.average - a.average);
}
/** Fatias do gráfico de entregas; vazio quando nenhuma tarefa foi avaliada pelo prazo. */
export function deliverySlices(period: StatisticsPeriod) {
  const { onTime, late } = period.deliveries;
  return ([
    { key: "onTime", value: onTime },
    { key: "late", value: late },
  ] as const).filter((slice) => slice.value > 0);
}
export function buildStatisticsCsv(period: StatisticsPeriod) {
  const summary = summarize(period);
  const rows: (string | number | null)[][] = [
    ["RELATÓRIO DEMONSTRATIVO DE DESEMPENHO ACADÊMICO — PLANEJAR-ME"],
    ["Período", period.label],
    ["Indicador", "Valor"],
    ["CR", summary.cr === null ? "Sem dados" : number(summary.cr)],
    ["Meta de nota", "7,0"],
    ["Presença global", percent(summary.frequency)],
    ["Horas de faltas", number(summary.absences)],
    ["Limite de faltas (h)", number(summary.limit)],
    ["Entregas no prazo", percent(summary.punctuality)],
    ["Pontuais", period.deliveries.onTime],
    ["Atrasadas", period.deliveries.late],
    ["Matérias seguras", summary.safe],
    ["Matérias seguras (%)", percent(summary.safePercent)],
    ["Em atenção", summary.attention],
    ["Críticas", summary.critical],
    [],
    [
      "Disciplina",
      "Média",
      "Carga horária (h)",
      "Aprovação",
      "Faltas (h)",
      "Limite (h)",
      "Uso do limite",
      "Risco de frequência",
    ],
    ...period.subjects.map((s) => [
      s.name,
      s.average === null ? "Sem dados" : number(s.average),
      s.hours,
      s.approval,
      number(s.absenceHours),
      s.absenceLimit,
      percent(absenceUse(s)),
      absenceStatus(s),
    ]),
    [],
    ["Disciplina", "Avaliação", "Data", "Peso (%)", "Nota"],
    ...period.subjects.flatMap((s) =>
      s.assessments.map((a) => [
        s.name,
        a.label,
        a.date,
        number(a.weight * 100),
        a.grade === null ? "Não realizada" : number(a.grade),
      ]),
    ),
    [],
    ["Semana", "Pontuais", "Atrasadas"],
    [
      "Anterior",
      period.deliveries.previousWeek.onTime,
      period.deliveries.previousWeek.late,
    ],
    [
      "Atual",
      period.deliveries.currentWeek.onTime,
      period.deliveries.currentWeek.late,
    ],
    [],
    ["Insights"],
    ...insights(period).map((i) => [i.text]),
  ];
  return (
    "\uFEFF" +
    rows
      .map((row) =>
        row
          .map(
            (cell) =>
              `"${String(cell ?? "Sem dados")
                .replace(/^[=+@-]/, "'$&")
                .replaceAll('"', '""')}"`,
          )
          .join(";"),
      )
      .join("\r\n")
  );
}
