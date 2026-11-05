import assert from "node:assert/strict";
import { test } from "node:test";
import { setup } from "./helpers/runtime.mjs";

const { load } = setup(() => {
  throw new Error("sem rede");
});
const { toApiWeekday, parseBounded, setupToUserUpdate, disciplineToCreate, shortcutToMaterial } =
  load("@/lib/wizard-payload");

test("segunda do wizard vira 1 e domingo vira 0 na API", () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(toApiWeekday), [1, 2, 3, 4, 5, 6, 0]);
});

test("números aceitam vírgula e %, e rejeitam vazio ou fora da faixa", () => {
  assert.equal(parseBounded("7,5", 10), 7.5);
  assert.equal(parseBounded("25%", 100), 25);
  assert.equal(parseBounded("0", 10), 0);
  assert.equal(parseBounded("", 10), undefined);
  assert.equal(parseBounded("11", 10), undefined);
  assert.equal(parseBounded("abc", 10), undefined);
});

test("só envia ao usuário o que foi preenchido", () => {
  assert.deepEqual({ ...setupToUserUpdate({}) }, {});
  assert.deepEqual(
    { ...setupToUserUpdate({ course: " ADS ", institution: "", average: "7,5", absenceLimit: "25%", averageType: "weighted" }) },
    { course: "ADS", passingScore: 7.5, maxAbsencePct: 25, defaultGradingSystem: "WEIGHTED" },
  );
});

test("disciplina converte carga e dias, e omite days vazio", () => {
  const discipline = { id: "x", name: "Cálculo", hours: "60h", days: [0, 6] };
  const created = disciplineToCreate(discipline, "user-1", { averageType: "weighted" });
  assert.equal(created.workloadHours, 60);
  assert.deepEqual([...created.days], [1, 0]);
  assert.equal(created.gradingSystem, "WEIGHTED");
  assert.equal(disciplineToCreate({ ...discipline, days: [] }, "user-1", {}).days, undefined);
});

test("atalho vira material SHORTCUT com protocolo", () => {
  assert.equal(shortcutToMaterial({ id: "x", name: "Moodle", link: "moodle.edu" }).url, "https://moodle.edu");
  assert.equal(shortcutToMaterial({ id: "x", name: "Moodle", link: "http://moodle.edu" }).url, "http://moodle.edu");
  assert.equal(shortcutToMaterial({ id: "x", name: "Moodle", link: "moodle.edu" }).type, "SHORTCUT");
});

test("wizard envia o horário de cada dia só quando há algum preenchido", () => {
  const { disciplineToCreate } = load("@/lib/wizard-payload");
  const base = { id: "a", name: "Cálculo", hours: "60h", days: [0, 2] };
  assert.equal(disciplineToCreate(base, "u", {}).schedules, undefined);
  const timed = { ...base, times: { 0: { startTime: "08:00", endTime: "10:00" }, 2: { endTime: "12:00" } } };
  assert.deepEqual(JSON.parse(JSON.stringify(disciplineToCreate(timed, "u", {}).schedules)), [
    { dayOfWeek: 1, startTime: "08:00", endTime: "10:00" },
    { dayOfWeek: 3, startTime: null, endTime: null },
  ]);
});
