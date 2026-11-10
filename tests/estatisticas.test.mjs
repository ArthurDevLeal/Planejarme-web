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
  averageBars,
  deliverySlices,
} = load("@/components/dashboard/estatisticas/calculations");

test("RN01: calculateApprovalStatus no sistema aritmético", () => {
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
  const today = "2026-10-15";
  const tasks = [
    {
      id: "t1",
      title: "Tarefa 1",
      dueDate: "2026-10-16T23:59:00.000Z",
      completedAt: null,
      status: "PENDING",
      priority: "HIGH",
      userId: "u1",
    },
    {
      id: "t2",
      title: "Tarefa 2",
      dueDate: "2026-10-14T23:59:00.000Z",
      completedAt: null,
      status: "PENDING",
      priority: "HIGH",
      userId: "u1",
    },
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
  assert.equal(period.subjects[0].absenceLimit, 15);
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

test("gráficos: sem dado não há barra nem fatia", () => {
  const deliveries = { onTime: 0, late: 0, previousWeek: { onTime: 0, late: 0 }, currentWeek: { onTime: 0, late: 0 } };
  const subject = (id, average) => ({ id, name: id, average, hours: 60, absenceHours: 0, absenceLimit: 15, approval: "Nota necessária", assessments: [] });
  const period = { id: "p", label: "p", subjects: [subject("a", 6), subject("b", null), subject("c", 9.5)], deliveries };

  // Os módulos rodam em outro contexto: comparar por JSON evita falso negativo de protótipo.
  const plain = (value) => JSON.parse(JSON.stringify(value));
  assert.deepEqual(plain(averageBars(period).map((bar) => [bar.id, bar.average])), [["c", 9.5], ["a", 6]]);
  assert.deepEqual(plain(averageBars({ ...period, subjects: [subject("b", null)] })), []);

  assert.deepEqual(plain(deliverySlices(period)), []);
  assert.deepEqual(plain(deliverySlices({ ...period, deliveries: { ...deliveries, onTime: 3 } })), [{ key: "onTime", value: 3 }]);
  assert.deepEqual(plain(deliverySlices({ ...period, deliveries: { ...deliveries, onTime: 3, late: 1 } })), [{ key: "onTime", value: 3 }, { key: "late", value: 1 }]);
});

test("período real leva a média para aprovação do aluno", () => {
  const period = buildStatisticsPeriodFromDashboard({ user: { passingScore: 6, maxAbsencePct: 25 }, disciplines: [], tasks: [], today: "2026-11-10" });
  assert.equal(period.passingScore, 6);
});
