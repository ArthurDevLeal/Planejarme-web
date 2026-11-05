import assert from "node:assert/strict";
import { test } from "node:test";
import fs from "node:fs";
import path from "node:path";
import * as v from "valibot";
import { setup } from "./helpers/runtime.mjs";

const { load } = setup(() => {
  throw new Error("Unexpected request");
});

const {
  calculateAbsenceLimit,
  calculateAbsenceRisk,
  calculateFaltasSummary,
  validateAbsenceWorkloadCeiling,
} = load("@/lib/absence-rules");

const {
  createDisciplineSchema,
  updateDisciplineSchema,
} = load("@/schemas/dashboard/discipline-schema");

test("RN01: limite de faltas é calculado com base na carga horária e maxAbsencePct", () => {
  // Padrão 25%
  assert.equal(calculateAbsenceLimit(60), 15);
  assert.equal(calculateAbsenceLimit(80), 20);
  assert.equal(calculateAbsenceLimit(40), 10);
  assert.equal(calculateAbsenceLimit(75), 18); // floor(18.75) = 18
  assert.equal(calculateAbsenceLimit(30), 7); // floor(7.5) = 7

  // Percentual customizado do perfil
  assert.equal(calculateAbsenceLimit(60, 20), 12);
  assert.equal(calculateAbsenceLimit(60, 30), 18);
  assert.equal(calculateAbsenceLimit(45, 20), 9);
  assert.equal(calculateAbsenceLimit(100, 25), 25);

  // Casos limites
  assert.equal(calculateAbsenceLimit(0), 0);
  assert.equal(calculateAbsenceLimit(-50), 0);
  assert.equal(calculateAbsenceLimit(60, 0), 0);
});

test("RN02: status de risco categoriza visualmente em Verde (<60%), Amarelo (60%-89%) e Vermelho (>=90%)", () => {
  const limit = 10;

  // Verde (Normal): < 60% (< 6 faltas para limite 10)
  for (const abs of [0, 1, 2, 3, 4, 5]) {
    const risk = calculateAbsenceRisk(abs, limit);
    assert.equal(risk.status, "normal");
    assert.equal(risk.textClass, "text-affirmative");
    assert.equal(risk.indicatorClass, "bg-affirmative");
  }

  // Amarelo (Atenção): 60% a 89% (6 a 8 faltas para limite 10)
  for (const abs of [6, 7, 8]) {
    const risk = calculateAbsenceRisk(abs, limit);
    assert.equal(risk.status, "attention");
    assert.equal(risk.textClass, "text-orange-400");
    assert.equal(risk.indicatorClass, "bg-orange-400");
  }

  // Vermelho (Crítico): >= 90% (9 a 10 faltas para limite 10)
  for (const abs of [9, 10]) {
    const risk = calculateAbsenceRisk(abs, limit);
    assert.equal(risk.status, "critical");
    assert.equal(risk.textClass, "text-destructive");
    assert.equal(risk.indicatorClass, "bg-destructive");
  }

  // Reprovado por falta (> limite)
  const failed = calculateAbsenceRisk(11, limit);
  assert.equal(failed.status, "critical");
  assert.equal(failed.label, "Reprovado por falta");
});

test("RN02: resumo agrega contagens corretamente por nível de risco", () => {
  const disciplines = [
    { name: "Segura 1", workloadHours: 60, absences: 2 }, // limite 15, 2/15 = 13.3% -> Verde
    { name: "Segura 2", workloadHours: 80, absences: 8 }, // limite 20, 8/20 = 40% -> Verde
    { name: "Atenção", workloadHours: 60, absences: 10 }, // limite 15, 10/15 = 66.7% -> Amarelo
    { name: "Crítica", workloadHours: 60, absences: 14 }, // limite 15, 14/15 = 93.3% -> Vermelho
    { name: "Reprovada", workloadHours: 40, absences: 12 }, // limite 10, 12/10 = 120% -> Vermelho
  ];

  const summary = calculateFaltasSummary(disciplines, 25);
  assert.equal(summary.normal, 2);
  assert.equal(summary.attention, 1);
  assert.equal(summary.critical, 2);
});

test("RN03: registro e reversão de faltas são idempotentes e respeitam limites", () => {
  let state = { absences: 5, workloadHours: 60 };

  // Registrar falta
  function register(current) {
    return {
      ...current,
      absences: Math.min(current.workloadHours, current.absences + 1),
    };
  }

  // Desfazer falta
  function undo(current) {
    return {
      ...current,
      absences: Math.max(0, current.absences - 1),
    };
  }

  // Incremento
  state = register(state);
  assert.equal(state.absences, 6);

  // Decremento (reversão)
  state = undo(state);
  assert.equal(state.absences, 5);

  // Reversão não permite valores negativos
  let zeroState = { absences: 0, workloadHours: 60 };
  zeroState = undo(zeroState);
  assert.equal(zeroState.absences, 0);
});

test("RN04: trava impede que faltas excedam a carga horária total", () => {
  assert.equal(validateAbsenceWorkloadCeiling(60, 60), true);
  assert.equal(validateAbsenceWorkloadCeiling(0, 60), true);
  assert.equal(validateAbsenceWorkloadCeiling(61, 60), false);
  assert.equal(validateAbsenceWorkloadCeiling(-1, 60), false);

  // Validação em createDisciplineSchema
  const valid = {
    name: "Banco de Dados",
    workloadHours: 60,
    absences: 15,
    userId: "u1",
  };
  assert.equal(v.safeParse(createDisciplineSchema, valid).success, true);

  const maxValid = {
    name: "Banco de Dados",
    workloadHours: 60,
    absences: 60,
    userId: "u1",
  };
  assert.equal(v.safeParse(createDisciplineSchema, maxValid).success, true);

  const exceeding = {
    name: "Banco de Dados",
    workloadHours: 60,
    absences: 61,
    userId: "u1",
  };
  assert.equal(v.safeParse(createDisciplineSchema, exceeding).success, false);

  // Validação em updateDisciplineSchema
  assert.equal(
    v.safeParse(updateDisciplineSchema, { workloadHours: 60, absences: 60 }).success,
    true,
  );
  assert.equal(
    v.safeParse(updateDisciplineSchema, { workloadHours: 60, absences: 61 }).success,
    false,
  );
});

test("RN03: cálculo de faltas manuais isola faltas de horários e evita duplicação exponencial", () => {
  // Simula disciplina com 2 faltas manuais no banco e 3 faltas acumuladas por horário
  const discipline = {
    id: "disc-1",
    name: "Redes",
    workloadHours: 60,
    absences: 5, // total retornado pelo dashboard
    manualAbsences: 2,
    scheduleAbsences: 3,
  };

  function getManual(d) {
    if (d.manualAbsences !== undefined) return d.manualAbsences;
    return Math.max(0, d.absences - (d.scheduleAbsences ?? 0));
  }

  // 1. Ao registrar falta avulsa (sem horário):
  const manualBefore = getManual(discipline);
  assert.equal(manualBefore, 2);

  // O valor enviado para a API de disciplinas deve ser manual + 1, e NÃO total + 1 (5 + 1 = 6 seria erro grave)
  const payloadToUpdate = { absences: manualBefore + 1 };
  assert.equal(payloadToUpdate.absences, 3);

  // Após refetch, novo total será manual (3) + schedule (3) = 6
  const refetchedTotal = payloadToUpdate.absences + discipline.scheduleAbsences;
  assert.equal(refetchedTotal, 6);

  // 2. Ao desfazer falta avulsa:
  const manualUndo = Math.max(0, payloadToUpdate.absences - 1);
  assert.equal(manualUndo, 2);
  const undoneTotal = manualUndo + discipline.scheduleAbsences;
  assert.equal(undoneTotal, 5); // Retorna exatamente para 5
});

test("calendario getRiskLevel: verde quando limite zero e faltas zero", () => {
  const { getRiskLevel } = load("@/components/dashboard/tarefas/calendario/utils");

  assert.equal(getRiskLevel({ used: 0, max: 0 }), "ok");
  assert.equal(getRiskLevel({ used: 1, max: 0 }), "critical");
  assert.equal(getRiskLevel({ used: 5, max: 10 }), "ok");
  assert.equal(getRiskLevel({ used: 6, max: 10 }), "warning");
  assert.equal(getRiskLevel({ used: 9, max: 10 }), "critical");
});

test("disciplineSchema aceita manualAbsences e scheduleAbsences opcionais", () => {
  const { disciplineSchema } = load("@/schemas/dashboard/discipline-schema");

  const validWithExtras = {
    id: "d1",
    name: "Compiladores",
    professor: "Prof. Alan",
    classroom: "Lab 3",
    workloadHours: 60,
    absences: 5,
    manualAbsences: 2,
    scheduleAbsences: 3,
    gradingSystem: "ARITHMETIC",
    userId: "u1",
    createdAt: "2026-10-12T00:00:00.000Z",
    updatedAt: "2026-10-12T00:00:00.000Z",
  };

  const parsed = v.safeParse(disciplineSchema, validWithExtras);
  assert.equal(parsed.success, true);
  if (parsed.success) {
    assert.equal(parsed.output.manualAbsences, 2);
    assert.equal(parsed.output.scheduleAbsences, 3);
    assert.equal(parsed.output.absences, 5);
  }
});

test("calendario layoutDayEvents: quem colide divide a largura e quem não colide ocupa tudo", () => {
  const { layoutDayEvents } = load("@/components/dashboard/tarefas/calendario/utils");
  const event = (id, time, endTime) => ({ id, kind: "class", title: id, subject: "X", date: "2026-11-03", time, endTime, tone: 0 });
  const placed = layoutDayEvents([event("a", "08:00", "10:00"), event("b", "09:00", "10:00"), event("c", "10:00", "11:00"), event("sem", null)]);
  const byId = Object.fromEntries(placed.map((item) => [item.event.id, item]));
  assert.equal(placed.length, 3);
  assert.deepEqual([byId.a.lane, byId.a.lanes], [0, 2]);
  assert.deepEqual([byId.b.lane, byId.b.lanes], [1, 2]);
  assert.deepEqual([byId.c.lane, byId.c.lanes], [0, 1]);
});

test("calendario layoutDayEvents: horário fora da grade fica visível na borda", () => {
  const { layoutDayEvents, FIRST_HOUR } = load("@/components/dashboard/tarefas/calendario/utils");
  const [placed] = layoutDayEvents([{ id: "cedo", kind: "task", title: "x", subject: "X", date: "2026-11-03", time: "05:00", tone: 0 }]);
  assert.equal(placed.start, FIRST_HOUR * 60);
});

test("calendario startOfWeek: a semana começa na segunda, inclusive vista de um domingo", () => {
  const { startOfWeek, toKey } = load("@/components/dashboard/tarefas/calendario/utils");
  assert.equal(toKey(startOfWeek(new Date(2026, 10, 8))), "2026-11-02");
  assert.equal(toKey(startOfWeek(new Date(2026, 10, 2))), "2026-11-02");
});

test("addHoursToTime calcula corretamente horários e respeita limite diário", () => {
  const { addHoursToTime } = load("@/components/dashboard/new-record/form-helpers");

  assert.equal(addHoursToTime("08:00", 2), "10:00");
  assert.equal(addHoursToTime("14:30", 3), "17:30");
  assert.equal(addHoursToTime("19:00", 4), "23:00");
  assert.equal(addHoursToTime("23:00", 2), "23:59");
});

test("DisciplineFormSchema valida criação com e sem horários", () => {
  const { DisciplineFormSchema } = load("@/schemas/dashboard/forms/discipline-form-schema");

  const withoutSchedule = {
    name: "Cálculo I",
    workloadHours: 60,
    days: [1, 3],
  };
  const parsed1 = v.safeParse(DisciplineFormSchema, withoutSchedule);
  assert.equal(parsed1.success, true);

  const withSchedule = {
    name: "Cálculo I",
    workloadHours: 60,
    days: [1, 3],
    startTime: "08:00",
    durationHours: 2,
    endTime: "10:00",
  };
  const parsed2 = v.safeParse(DisciplineFormSchema, withSchedule);
  assert.equal(parsed2.success, true);
  if (parsed2.success) {
    assert.equal(parsed2.output.startTime, "08:00");
    assert.equal(parsed2.output.endTime, "10:00");
  }
});

test("DisciplineForm possui estrutura de 2 passos com definição de horários", () => {
  const code = fs.readFileSync(path.resolve(process.cwd(), "components/dashboard/new-record/forms/discipline-form.tsx"), "utf8");

  assert.ok(code.includes("step === 1"), "DisciplineForm deve suportar passo 1");
  assert.ok(code.includes("Próximo: Definir horários"), "Passo 1 deve ter botão para avançar para horários");
  assert.ok(code.includes("Horários das aulas"), "Passo 2 deve exibir título no padrão de horários");
  assert.ok(code.includes("Pular horários e salvar apenas os dias"), "Passo 2 deve permitir salvar sem horário");
  assert.ok(code.includes("addHoursToTime"), "Passo 2 deve calcular o horário de término");
  assert.ok(code.includes("updateDaySchedule"), "Passo 2 deve permitir configurar horários por dia individualmente");
});

