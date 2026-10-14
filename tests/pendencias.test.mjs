import assert from "node:assert/strict";
import { test } from "node:test";
import { setup } from "./helpers/runtime.mjs";

const { load } = setup(() => {
  throw new Error("Unexpected request");
});

const {
  formatTaskDueDate,
  getTaskSectionId,
  getTaskDateKey,
  PRIORITY_LABEL,
  PRIORITY_DIFF_MAP,
} = load("@/lib/pendencias-helpers");

const {
  createTaskSchema,
  updateTaskSchema,
} = load("@/schemas/dashboard/task-schema");

const {
  academicDate,
  shiftDate,
  endOfAcademicDay,
} = load("@/lib/academic-date");

test("formatTaskDueDate formata corretamente os estados de prazo", () => {
  const today = "2026-10-13";

  // Concluída
  assert.equal(formatTaskDueDate("2026-10-10T15:00:00Z", today, true), "Concluída");

  // Venceu ontem
  const yesterdayIso = `${shiftDate(today, -1)}T15:00:00Z`;
  assert.equal(formatTaskDueDate(yesterdayIso, today, false), "Venceu ontem");

  // Venceu há mais dias
  const pastIso = "2026-10-05T15:00:00Z";
  assert.match(formatTaskDueDate(pastIso, today, false), /Venceu em 5 out/);

  // Hoje
  const todayIso = `${today}T15:00:00Z`;
  assert.equal(formatTaskDueDate(todayIso, today, false), "Hoje · 23:59");

  // Amanhã
  const tomorrowIso = `${shiftDate(today, 1)}T15:00:00Z`;
  assert.equal(formatTaskDueDate(tomorrowIso, today, false), "Amanhã · 23:59");
});

test("getTaskSectionId distribui tarefas entre overdue, upcoming e completed", () => {
  const today = "2026-10-13";

  const completedTask = {
    id: "1",
    title: "Tarefa 1",
    status: "COMPLETED",
    dueDate: "2026-10-10T15:00:00Z",
  };
  assert.equal(getTaskSectionId(completedTask, today), "completed");

  const overdueTask = {
    id: "2",
    title: "Tarefa 2",
    status: "PENDING",
    dueDate: "2026-10-11T15:00:00Z",
  };
  assert.equal(getTaskSectionId(overdueTask, today), "overdue");

  const upcomingTask = {
    id: "3",
    title: "Tarefa 3",
    status: "PENDING",
    dueDate: "2026-10-14T15:00:00Z",
  };
  assert.equal(getTaskSectionId(upcomingTask, today), "upcoming");
});

test("PRIORITY_LABEL e PRIORITY_DIFF_MAP mapeiam todas as prioridades esperadas", () => {
  assert.equal(PRIORITY_LABEL.HIGH, "Alta");
  assert.equal(PRIORITY_LABEL.MEDIUM, "Média");
  assert.equal(PRIORITY_LABEL.LOW, "Baixa");
  assert.equal(PRIORITY_LABEL.high, "Alta");
  assert.equal(PRIORITY_LABEL.medium, "Média");
  assert.equal(PRIORITY_LABEL.low, "Baixa");

  assert.equal(PRIORITY_DIFF_MAP.HIGH, "high");
  assert.equal(PRIORITY_DIFF_MAP.MEDIUM, "medium");
  assert.equal(PRIORITY_DIFF_MAP.LOW, "low");
  assert.equal(PRIORITY_DIFF_MAP.Alta, "high");
  assert.equal(PRIORITY_DIFF_MAP.Média, "medium");
  assert.equal(PRIORITY_DIFF_MAP.Baixa, "low");
});
