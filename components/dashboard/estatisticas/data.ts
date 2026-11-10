export type ApprovalStatus =
  "Já aprovado" | "Nota necessária" | "Matematicamente reprovado";
export interface Assessment {
  label: string;
  date: string;
  weight: number;
  grade: number | null;
}
export interface StatisticsSubject {
  id: string;
  name: string;
  average: number | null;
  hours: number;
  absenceHours: number;
  absenceLimit: number;
  approval: ApprovalStatus;
  assessments: Assessment[];
}
export interface StatisticsPeriod {
  id: string;
  label: string;
  /** Média para aprovação do aluno; ausente nos dados de demonstração (vale 7). */
  passingScore?: number;
  subjects: StatisticsSubject[];
  deliveries: {
    onTime: number;
    late: number;
    previousWeek: { onTime: number; late: number };
    currentWeek: { onTime: number; late: number };
  };
}
const evaluations = (
  grades: (number | null)[],
  dates = ["2026-08-14", "2026-09-18", "2026-11-20"],
): Assessment[] =>
  grades.map((grade, i) => ({
    label: ["P1", "Trabalho", "P2"][i],
    date: dates[i],
    weight: [0.4, 0.2, 0.4][i],
    grade,
  }));
const current: StatisticsSubject[] = [
  {
    id: "algoritmos",
    name: "Algoritmos",
    average: 8.5,
    hours: 60,
    absenceHours: 2,
    absenceLimit: 15,
    approval: "Já aprovado",
    assessments: evaluations([8, 8.5, 9]),
  },
  {
    id: "calculo",
    name: "Cálculo I",
    average: 5,
    hours: 80,
    absenceHours: 18.6,
    absenceLimit: 20,
    approval: "Nota necessária",
    assessments: evaluations([5, null, null]),
  },
  {
    id: "fisica",
    name: "Física Aplicada",
    average: 8,
    hours: 60,
    absenceHours: 9,
    absenceLimit: 15,
    approval: "Já aprovado",
    assessments: evaluations([7.5, 8, 8.5]),
  },
  {
    id: "estrutura",
    name: "Estrutura de Dados",
    average: 9,
    hours: 60,
    absenceHours: 0,
    absenceLimit: 15,
    approval: "Já aprovado",
    assessments: evaluations([8.5, 9, 9.5]),
  },
];
const previous: StatisticsSubject[] = current.map((s, i) => ({
  ...s,
  average: [7.5, 6, 3, 8][i],
  absenceHours: [3, 5, 2, 0][i],
  approval:
    i === 2
      ? "Matematicamente reprovado"
      : i === 1
        ? "Nota necessária"
        : "Já aprovado",
  assessments:
    i === 2
      ? [
          { label: "P1", date: "2026-03-13", weight: 0.4, grade: 3 },
          { label: "Trabalho", date: "2026-04-17", weight: 0.4, grade: 3 },
          { label: "P2", date: "2026-06-19", weight: 0.2, grade: null },
        ]
      : evaluations([[7, 7.5, 8], [6, null, null], [], [7.5, 8, 8.5]][i], [
          "2026-03-13",
          "2026-04-17",
          "2026-06-19",
        ]),
}));
export const statisticsPeriods: StatisticsPeriod[] = [
  {
    id: "current",
    label: "Semestre Atual (2026.2)",
    subjects: current,
    deliveries: {
      onTime: 12,
      late: 2,
      previousWeek: { onTime: 5, late: 0 },
      currentWeek: { onTime: 3, late: 1 },
    },
  },
  {
    id: "previous",
    label: "Semestre Anterior",
    subjects: previous,
    deliveries: {
      onTime: 18,
      late: 1,
      previousWeek: { onTime: 4, late: 1 },
      currentWeek: { onTime: 5, late: 0 },
    },
  },
  {
    id: "course",
    label: "Visão Geral do Curso",
    subjects: [
      ...previous.map((s) => ({
        ...s,
        id: `${s.id}-previous`,
        name: `${s.name} · 2026.1`,
      })),
      ...current.map((s) => ({ ...s, name: `${s.name} · 2026.2` })),
    ],
    deliveries: {
      onTime: 30,
      late: 3,
      previousWeek: { onTime: 5, late: 0 },
      currentWeek: { onTime: 3, late: 1 },
    },
  },
];
