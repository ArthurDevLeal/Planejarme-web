import assert from "node:assert/strict";
import { test } from "node:test";
import { setup } from "./helpers/runtime.mjs";

const { load } = setup(() => {
  throw new Error("Unexpected request");
});

const {
  calculateApprovalStatus,
  isTaskLate,
  isTaskOnTime,
  calculateDeliveries,
  buildStatisticsPeriodFromDashboard,
} = load("@/lib/statistics-helpers");

const {
  buildStatisticsCsv,
  summarize,
  insights,
  evolution,
  absenceStatus,
  absenceUse,
} = load("@/components/dashboard/estatisticas/calculations");

test("RN01: calculateApprovalStatus no sistema aritmético", () => {
  // Já aprovado: mesmo tirando 0 na restante, média >= 7
  // Ex: 3 provas, P1=8, P2=8, P3=null -> pior cenário: (8 + 8 + 0)/3 = 5.33 -> Nota necessária
  const discNeedMore = {
    id: "1",
    name: "Cálculo",
    gradingSystem: "ARITHMETIC",
    workloadHours: 60,
    absences: 0,
    evaluations: [
      { id: "e1", title: "P1", weight: 1, score: 8, date: "2026-09-01" },
      { id: "e2", title: "P2", weight: 1, score: 8, date: "2026-10-01" },
      { id: "e3", title: "P3", weight: 1, score: null, date: "2026-11-01" },
    ],
  };
  assert.equal(calculateApprovalStatus(discNeedMore, 7.0), "Nota necessária");

  // Já aprovado: 2 provas, P1=9, P2=8 -> média 8.5 >= 7
  const discApproved = {
    id: "2",
    name: "Álgebra",
    gradingSystem: "ARITHMETIC",
    workloadHours: 60,
    absences: 0,
    evaluations: [
      { id: "e1", title: "P1", weight: 1, score: 9.0, date: "2026-09-01" },
      { id: "e2", title: "P2", weight: 1, score: 8.0, date: "2026-10-01" },
    ],
  };
  assert.equal(calculateApprovalStatus(discApproved, 7.0), "Já aprovado");

  // Matematicamente reprovado: 2 provas de peso 1, P1=2, P2=null -> melhor cenário: (2 + 10)/2 = 6.0 < 7
  const discReproved = {
    id: "3",
    name: "Física",
    gradingSystem: "ARITHMETIC",
    workloadHours: 60,
    absences: 0,
    evaluations: [
      { id: "e1", title: "P1", weight: 1, score: 2.0, date: "2026-09-01" },
      { id: "e2", title: "P2", weight: 1, score: null, date: "2026-10-01" },
    ],
  };
  assert.equal(calculateApprovalStatus(discReproved, 7.0), "Matematicamente reprovado");
});

test("RN01: calculateApprovalStatus no sistema ponderado", () => {
  // P1 (peso 0.4) = 8.0, P2 (peso 0.6) = null
  // Pior cenário: (8 * 0.4 + 0 * 0.6) / 1.0 = 3.2
  // Melhor cenário: (8 * 0.4 + 10 * 0.6) / 1.0 = 9.2
  const discWeightedPending = {
    id: "4",
    name: "Sistemas",
    gradingSystem: "WEIGHTED",
    workloadHours: 60,
    absences: 0,
    evaluations: [
      { id: "e1", title: "P1", weight: 0.4, score: 8.0, date: "2026-09-01" },
      { id: "e2", title: "P2", weight: 0.6, score: null, date: "2026-10-01" },
    ],
  };
  assert.equal(calculateApprovalStatus(discWeightedPending, 7.0), "Nota necessária");

  // P1 (peso 0.8) = 9.0, P2 (peso 0.2) = null
  // Pior cenário: (9 * 0.8 + 0 * 0.2) / 1.0 = 7.2 >= 7.0 -> Já aprovado!
  const discWeightedAlready = {
    id: "5",
    name: "Redes",
    gradingSystem: "WEIGHTED",
    workloadHours: 60,
    absences: 0,
    evaluations: [
      { id: "e1", title: "P1", weight: 0.8, score: 9.0, date: "2026-09-01" },
      { id: "e2", title: "P2", weight: 0.2, score: null, date: "2026-10-01" },
    ],
  };
  assert.equal(calculateApprovalStatus(discWeightedAlready, 7.0), "Já aprovado");

  // P1 (peso 0.7) = 2.0, P2 (peso 0.3) = null
  // Melhor cenário: (2 * 0.7 + 10 * 0.3) / 1.0 = 4.4 < 7.0 -> Matematicamente reprovado!
  const discWeightedFailed = {
    id: "6",
    name: "Compiladores",
    gradingSystem: "WEIGHTED",
    workloadHours: 60,
    absences: 0,
    evaluations: [
      { id: "e1", title: "P1", weight: 0.7, score: 2.0, date: "2026-09-01" },
      { id: "e2", title: "P2", weight: 0.3, score: null, date: "2026-10-01" },
    ],
  };
  assert.equal(calculateApprovalStatus(discWeightedFailed, 7.0), "Matematicamente reprovado");
});

test("RN02: pontualidade de tarefas concluídas e pendentes", () => {
  const today = "2026-10-15";

  // Concluída antes do prazo
  const taskOnTimeCompleted = {
    id: "t1",
    title: "Tarefa 1",
    dueDate: "2026-10-10T23:59:00.000Z",
    completedAt: "2026-10-08T15:00:00.000Z",
    status: "COMPLETED",
    priority: "MEDIUM",
    userId: "u1",
  };
  assert.equal(isTaskLate(taskOnTimeCompleted, today), false);
  assert.equal(isTaskOnTime(taskOnTimeCompleted, today), true);

  // Concluída com atraso
  const taskLateCompleted = {
    id: "t2",
    title: "Tarefa 2",
    dueDate: "2026-10-05T23:59:00.000Z",
    completedAt: "2026-10-08T15:00:00.000Z",
    status: "COMPLETED",
    priority: "MEDIUM",
    userId: "u1",
  };
  assert.equal(isTaskLate(taskLateCompleted, today), true);
  assert.equal(isTaskOnTime(taskLateCompleted, today), false);

  // Pendente dentro do prazo futuro
  const taskPendingFuture = {
    id: "t3",
    title: "Tarefa 3",
    dueDate: "2026-10-20T23:59:00.000Z",
    completedAt: null,
    status: "PENDING",
    priority: "HIGH",
    userId: "u1",
  };
  assert.equal(isTaskLate(taskPendingFuture, today), false);
  assert.equal(isTaskOnTime(taskPendingFuture, today), true);

  // Pendente com prazo vencido
  const taskPendingOverdue = {
    id: "t4",
    title: "Tarefa 4",
    dueDate: "2026-10-12T23:59:00.000Z",
    completedAt: null,
    status: "PENDING",
    priority: "HIGH",
    userId: "u1",
  };
  assert.equal(isTaskLate(taskPendingOverdue, today), true);
  assert.equal(isTaskOnTime(taskPendingOverdue, today), false);
});

test("RN03: consolidação de entregas semanais e semestrais", () => {
  const today = "2026-10-15"; // Quinta-feira
  // Semana atual: 2026-10-11 a 2026-10-17
  // Semana anterior: 2026-10-04 a 2026-10-10
  const tasks = [
    // Atual - no prazo
    {
      id: "t1",
      title: "Tarefa 1",
      dueDate: "2026-10-16T23:59:00.000Z",
      completedAt: null,
      status: "PENDING",
      priority: "HIGH",
      userId: "u1",
    },
    // Atual - atrasada (venceu ontem)
    {
      id: "t2",
      title: "Tarefa 2",
      dueDate: "2026-10-14T23:59:00.000Z",
      completedAt: null,
      status: "PENDING",
      priority: "HIGH",
      userId: "u1",
    },
    // Anterior - concluída no prazo
    {
      id: "t3",
      title: "Tarefa 3",
      dueDate: "2026-10-08T23:59:00.000Z",
      completedAt: "2026-10-07T10:00:00.000Z",
      status: "COMPLETED",
      priority: "LOW",
      userId: "u1",
    },
  ];

  const deliveries = calculateDeliveries(tasks, today);
  assert.equal(deliveries.onTime, 2);
  assert.equal(deliveries.late, 1);
  assert.equal(deliveries.currentWeek.onTime, 1);
  assert.equal(deliveries.currentWeek.late, 1);
  assert.equal(deliveries.previousWeek.onTime, 1);
  assert.equal(deliveries.previousWeek.late, 0);
});

test("RN04: buildStatisticsPeriodFromDashboard transforma dados com integridade", () => {
  const dashboard = {
    today: "2026-10-15",
    currentSemesterId: "sem-2026-2",
    currentSemesterName: "2026.2",
    semesters: [
      { id: "sem-2026-2", name: "2026.2", isCurrent: true, startDate: "2026-08-01", endDate: "2026-12-20" },
    ],
    user: {
      id: "user-1",
      name: "Arthur",
      email: "arthur@test.com",
      phone: null,
      course: "Engenharia de Software",
      institution: "Universidade",
      passingScore: 7,
      maxAbsencePct: 25,
    },
    disciplines: [
      {
        id: "d1",
        name: "Algoritmos",
        workloadHours: 60,
        absences: 4,
        gradingSystem: "ARITHMETIC",
        userId: "user-1",
        evaluations: [
          { id: "ev1", title: "P1", weight: 1, score: 8.5, date: "2026-09-15T00:00:00.000Z" },
        ],
        schedules: [],
        materials: [],
      },
    ],
    tasks: [],
    inboxItems: [],
    notifications: [],
    summary: {
      disciplineCount: 1,
      totalWorkloadHours: 60,
      totalAbsences: 4,
      scheduleCount: 0,
      materialCount: 0,
      evaluationCount: 1,
      pendingTaskCount: 0,
      unreadNotificationCount: 0,
    },
  };

  const period = buildStatisticsPeriodFromDashboard(dashboard);
  assert.equal(period.id, "sem-2026-2");
  assert.equal(period.label, "Semestre Atual (2026.2)");
  assert.equal(period.subjects.length, 1);
  assert.equal(period.subjects[0].name, "Algoritmos");
  assert.equal(period.subjects[0].absenceLimit, 15); // 60 * 25%
  assert.equal(period.subjects[0].average, 8.5);
  assert.equal(period.subjects[0].assessments.length, 1);
  assert.equal(period.subjects[0].assessments[0].grade, 8.5);

  const s = summarize(period);
  assert.equal(s.cr, 8.5);
  assert.equal(s.hours, 60);
  assert.equal(s.absences, 4);

  const csv = buildStatisticsCsv(period);
  assert.ok(csv.startsWith("\uFEFF"));
  assert.ok(csv.includes("RELATÓRIO DEMONSTRATIVO"));
  assert.ok(csv.includes('"Algoritmos"'));
  assert.ok(csv.includes('"8,5"'));
});
