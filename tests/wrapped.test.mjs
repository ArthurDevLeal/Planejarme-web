import assert from "node:assert/strict";
import { test } from "node:test";
import { setup } from "./helpers/runtime.mjs";

const { load } = setup(() => { throw new Error("Unexpected request"); });
const { wrappedCards } = load("@/lib/wrapped");
const { SKIES } = load("@/lib/skies");

const empty = {
  semesterName: "2026.2", attendancePct: null, disciplineCount: 0, passedCount: 0, bestGrade: null, biggestTurnaround: null,
  mostMissedWeekday: null, tasksCompleted: 0, quizzesDone: 0, quizAverage: null, classmatesImported: 0, daysToEnd: 10, available: false,
};

test("sem dados: só abertura e fechamento, céu da manhã à noite", () => {
  const cards = wrappedCards(empty);
  assert.deepEqual(Array.from(cards, (card) => card.id), ["abertura", "fechamento"]);
  assert.equal(cards[0].sky.back, SKIES.manha.back.toLowerCase());
  assert.equal(cards[1].sky.back, SKIES.noite.back.toLowerCase());
  assert.equal(cards[1].value, null);
});

test("cada dado vira um cartão, na ordem, com nota em pt-BR e plural certo", () => {
  const cards = wrappedCards({
    ...empty, disciplineCount: 5, passedCount: 4, attendancePct: 91,
    bestGrade: { disciplineName: "Cálculo II", evaluationTitle: "P2", score: 9.5 },
    biggestTurnaround: { disciplineName: "Física", lowestScore: 3.25, passingScore: 6 },
    mostMissedWeekday: { dayOfWeek: 1, count: 1 }, tasksCompleted: 0, quizzesDone: 3, quizAverage: 7.5, classmatesImported: 2,
  });
  assert.deepEqual(Array.from(cards, (card) => card.id), ["abertura", "frequencia", "melhor-nota", "virada", "dia", "tarefas", "colegas", "fechamento"]);
  const byId = Object.fromEntries(cards.map((card) => [card.id, card]));
  assert.equal(byId.frequencia.value, "91%");
  assert.equal(byId["melhor-nota"].value, "9,5");
  assert.equal(byId.virada.value, "3,25");
  assert.match(byId.dia.text, /^falta às segundas-feiras/);
  assert.equal(byId.tarefas.value, "3");
  assert.match(byId.tarefas.text, /simulados feitos, com média 7,5/);
  assert.equal(byId.fechamento.value, "4 de 5");
});
