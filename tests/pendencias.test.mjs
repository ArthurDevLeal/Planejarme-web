import assert from "node:assert/strict";
import { test } from "node:test";
import { setup } from "./helpers/runtime.mjs";

const { load } = setup(() => {
  throw new Error("Unexpected request");
});

const {
  formatTaskDueDate,
  PRIORITY_LABEL,
  PRIORITY_DIFF_MAP,
} = load("@/lib/pendencias-helpers");

const { shiftDate } = load("@/lib/academic-date");
const { columnForStatus } = load("@/components/dashboard/tarefas/pendencias/board-data");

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

test("columnForStatus leva a tarefa pendente vencida para A fazer", () => {
  assert.equal(columnForStatus("PENDING"), "todo");
  assert.equal(columnForStatus("OVERDUE"), "todo");
  assert.equal(columnForStatus("IN_PROGRESS"), "doing");
  assert.equal(columnForStatus("COMPLETED"), "done");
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
