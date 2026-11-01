import assert from "node:assert/strict";
import { test } from "node:test";
import { setup } from "./helpers/runtime.mjs";

const { load } = setup(() => {
  throw new Error("Unexpected request");
});

const {
  calculateCurrentAverage,
  calculateNeededOnNext,
  calculateNeededOnFinal,
  calculateFinalAverage,
  calculateWeightSum,
  fromEvaluationToSimulada,
  getWeightPlanStatus,
  roundGrade,
  formatGrade,
} = load("@/lib/calculadora-helpers");

test("RN01: calculateCurrentAverage aritmética e ponderada", () => {
  // Aritmética com avaliações preenchidas e pendentes
  const itemsArithmetic = [
    { id: "1", nome: "P1", peso: 1, pesoPercent: 50, nota: 8.0, status: "confirmada" },
    { id: "2", nome: "P2", peso: 1, pesoPercent: 50, nota: 6.0, status: "confirmada" },
    { id: "3", nome: "P3", peso: 1, pesoPercent: 50, nota: null, status: "pendente" },
  ];
  const avgArith = calculateCurrentAverage(itemsArithmetic, "ARITHMETIC");
  assert.equal(avgArith, 7.0);

  // Sem avaliações com nota
  const itemsEmpty = [
    { id: "1", nome: "P1", peso: 1, pesoPercent: 100, nota: null, status: "pendente" },
  ];
  assert.equal(calculateCurrentAverage(itemsEmpty, "ARITHMETIC"), null);

  // Ponderada: P1 (peso 4) = 8.0, P2 (peso 6) = 5.0 -> (8*4 + 5*6)/10 = 6.2
  const itemsWeighted = [
    { id: "1", nome: "P1", peso: 4, pesoPercent: 40, nota: 8.0, status: "confirmada" },
    { id: "2", nome: "P2", peso: 6, pesoPercent: 60, nota: 5.0, status: "confirmada" },
    { id: "3", nome: "P3", peso: 5, pesoPercent: 50, nota: null, status: "pendente" },
  ];
  const avgWeighted = calculateCurrentAverage(itemsWeighted, "WEIGHTED");
  assert.equal(avgWeighted, 6.2);
});

test("RN02: calculateNeededOnNext no sistema aritmético", () => {
  // Meta 7.0, 3 provas no total. P1=8.0, P2=null, P3=null
  // Soma necessária total = 7.0 * 3 = 21.0. Falta: 21.0 - 8.0 = 13.0 nas 2 provas -> média 6.5
  const itemsMultiPending = [
    { id: "1", nome: "P1", peso: 1, pesoPercent: 33.3, nota: 8.0, status: "confirmada" },
    { id: "2", nome: "P2", peso: 1, pesoPercent: 33.3, nota: null, status: "pendente" },
    { id: "3", nome: "P3", peso: 1, pesoPercent: 33.3, nota: null, status: "pendente" },
  ];
  const resMulti = calculateNeededOnNext(itemsMultiPending, "ARITHMETIC", 7.0);
  assert.equal(resMulti.needed, 6.5);
  assert.equal(resMulti.description, "Você precisa de média");
  assert.ok(resMulti.highlight?.includes("6.50"));

  // 1 prova pendente: P1=8.0, P2=null. Total 2 provas. Meta = 14.0. Falta 6.0 na P2
  const itemsSinglePending = [
    { id: "1", nome: "P1", peso: 1, pesoPercent: 50, nota: 8.0, status: "confirmada" },
    { id: "2", nome: "P2", peso: 1, pesoPercent: 50, nota: null, status: "pendente" },
  ];
  const resSingle = calculateNeededOnNext(itemsSinglePending, "ARITHMETIC", 7.0);
  assert.equal(resSingle.needed, 6.0);
  assert.equal(resSingle.description, "Você precisa de");
  assert.ok(resSingle.highlight?.includes("6.00 na P2 para passar"));

  // Já aprovado: P1=10, P2=10, meta 7.0 para 2 provas -> Meta atingida
  const itemsAllDone = [
    { id: "1", nome: "P1", peso: 1, pesoPercent: 50, nota: 10.0, status: "confirmada" },
    { id: "2", nome: "P2", peso: 1, pesoPercent: 50, nota: 10.0, status: "confirmada" },
  ];
  const resDone = calculateNeededOnNext(itemsAllDone, "ARITHMETIC", 7.0);
  assert.equal(resDone.needed, 0);
  assert.equal(resDone.description, "Parabéns!");
  assert.equal(resDone.highlight, "Meta atingida");

  // Matematicamente na final: P1=2.0, P2=null. Para 2 provas e meta 7.0, precisaria de 12.0 (> 10)
  const itemsUnreachable = [
    { id: "1", nome: "P1", peso: 1, pesoPercent: 50, nota: 2.0, status: "confirmada" },
    { id: "2", nome: "P2", peso: 1, pesoPercent: 50, nota: null, status: "pendente" },
  ];
  const resUnreachable = calculateNeededOnNext(itemsUnreachable, "ARITHMETIC", 7.0);
  assert.equal(resUnreachable.needed, 12.0);
  assert.equal(resUnreachable.description, "Atenção");
  assert.equal(resUnreachable.highlight, "Matematicamente na final");
});

test("RN03: calculateNeededOnNext no sistema ponderado", () => {
  // P1 (peso 4) = 8.0, P2 (peso 6) = null. Meta 7.0
  // Soma ponderada necessária = 7.0 * 10 = 70. Atual: 8.0 * 4 = 32.
  // Falta: 70 - 32 = 38 no peso 6 => 38 / 6 = 6.333...
  const itemsWeighted = [
    { id: "1", nome: "P1", peso: 4, pesoPercent: 40, nota: 8.0, status: "confirmada" },
    { id: "2", nome: "P2", peso: 6, pesoPercent: 60, nota: null, status: "pendente" },
  ];
  const resWeighted = calculateNeededOnNext(itemsWeighted, "WEIGHTED", 7.0);
  assert.ok(Math.abs((resWeighted.needed ?? 0) - 6.333) < 0.01);
  assert.ok(resWeighted.highlight?.includes("6.33 na P2 para passar"));
});

test("RN04: calculateNeededOnFinal e simulação da prova final", () => {
  // Média semestral >= meta: não precisa de final
  const resNoFinal = calculateNeededOnFinal(7.5, 7.0);
  assert.equal(resNoFinal.needed, 0);
  assert.equal(resNoFinal.scoreText, "0/10");
  assert.equal(resNoFinal.description, "Você não precisa se preocupar com a final.");

  // Média semestral = 5.0, meta = 7.0
  // Nota necessária na final = 2 * 7.0 - 5.0 = 9.0
  const resNeedsFinal = calculateNeededOnFinal(5.0, 7.0);
  assert.equal(resNeedsFinal.needed, 9.0);
  assert.equal(resNeedsFinal.scoreText, "9.00/10");
  assert.equal(resNeedsFinal.description, "Você precisa de pelo menos 9.00 na prova final.");

  // Média semestral = 3.0, meta = 7.0 => 2 * 7 - 3 = 11.0 (> 10)
  const resImpossible = calculateNeededOnFinal(3.0, 7.0);
  assert.equal(resImpossible.scoreText, "> 10");
  assert.equal(
    resImpossible.description,
    "Média semestral insuficiente para recuperação na prova final.",
  );

  // Média semestral null
  const resNull = calculateNeededOnFinal(null, 7.0);
  assert.equal(resNull.scoreText, "—");

  // Simulação da média final
  // Média semestral 5.0 + Nota Final 9.0 => (5 + 9) / 2 = 7.0
  assert.equal(calculateFinalAverage(5.0, 9.0), 7.0);
  // Média semestral 6.0 + Nota Final 8.0 => (6 + 8) / 2 = 7.0
  assert.equal(calculateFinalAverage(6.0, 8.0), 7.0);
});

test("RN05: fromEvaluationToSimulada e calculateWeightSum", () => {
  const evWithScore = {
    id: "e1",
    title: "Prova 1",
    weight: 4,
    score: 8.5,
    date: "2026-10-20T00:00:00.000Z",
    disciplineId: "d1",
    createdAt: "2026-08-01T00:00:00.000Z",
    updatedAt: "2026-08-01T00:00:00.000Z",
  };
  const sim1 = fromEvaluationToSimulada(evWithScore, 10);
  assert.equal(sim1.id, "e1");
  assert.equal(sim1.nome, "Prova 1");
  assert.equal(sim1.nota, 8.5);
  assert.equal(sim1.peso, 4);
  assert.equal(sim1.pesoPercent, 40);
  assert.equal(sim1.status, "confirmada");

  const evPending = {
    id: "e2",
    title: "Prova 2",
    weight: 6,
    score: null,
    date: "2026-11-20T00:00:00.000Z",
    disciplineId: "d1",
    createdAt: "2026-08-01T00:00:00.000Z",
    updatedAt: "2026-08-01T00:00:00.000Z",
  };
  const sim2 = fromEvaluationToSimulada(evPending, 10);
  assert.equal(sim2.status, "pendente");
  assert.equal(sim2.pesoPercent, 60);

  const totalWeight = calculateWeightSum([sim1, sim2]);
  assert.equal(totalWeight, 100);
});

test("RN09: arredondamento com 2 casas segue a preferência", () => {
  assert.equal(roundGrade(6.333, "NEAREST"), 6.33);
  assert.equal(roundGrade(6.335, "NEAREST"), 6.34);
  assert.equal(roundGrade(6.331, "UP"), 6.34);
  assert.equal(roundGrade(6.339, "DOWN"), 6.33);
  // 6.33 * 100 vira 632.999… em ponto flutuante; não pode cair para 6.32.
  assert.equal(roundGrade(6.33, "DOWN"), 6.33);
  assert.equal(roundGrade(7, "UP"), 7);
  assert.equal(formatGrade(9, "NEAREST"), "9.00");

  const evaluations = [
    { id: "1", nome: "P1", peso: 4, pesoPercent: 40, nota: 8.0, status: "confirmada" },
    { id: "2", nome: "P2", peso: 6, pesoPercent: 60, nota: null, status: "pendente" },
  ];
  assert.ok(calculateNeededOnNext(evaluations, "WEIGHTED", 7, "UP").highlight?.includes("6.34 na P2"));
  assert.ok(calculateNeededOnNext(evaluations, "WEIGHTED", 7, "DOWN").highlight?.includes("6.33 na P2"));
  assert.equal(calculateNeededOnFinal(5.333, 7, "UP").scoreText, "8.67/10");
});

test("RN06: plano de pesos precisa fechar 100%", () => {
  assert.equal(getWeightPlanStatus(100), "complete");
  assert.equal(getWeightPlanStatus(99.98), "complete");
  assert.equal(getWeightPlanStatus(70), "incomplete");
  assert.equal(getWeightPlanStatus(120), "exceeded");

  // Peso absoluto: 3 provas de peso 1 somam 30%, não 100%.
  const ev = (id, weight) => ({
    id, title: id, weight, score: null, date: "2026-10-20T00:00:00.000Z", disciplineId: "d1",
    createdAt: "2026-08-01T00:00:00.000Z", updatedAt: "2026-08-01T00:00:00.000Z",
  });
  const plan = [ev("a", 1), ev("b", 1), ev("c", 1)].map((item) => fromEvaluationToSimulada(item));
  assert.equal(calculateWeightSum(plan), 30);
  assert.equal(getWeightPlanStatus(calculateWeightSum(plan)), "incomplete");
});
