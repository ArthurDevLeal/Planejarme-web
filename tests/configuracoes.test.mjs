import assert from "node:assert/strict";
import { test } from "node:test";
import { setup } from "./helpers/runtime.mjs";

const calls = [];
const sampleSemester = {
  id: "sem-1",
  name: "2026.2",
  isCurrent: true,
  startDate: "2026-08-01",
  endDate: "2026-12-20",
};
const sampleDiscipline = {
  id: "disc-1",
  name: "Cálculo I",
  professor: null,
  classroom: null,
  workloadHours: 60,
  absences: 0,
  gradingSystem: "ARITHMETIC",
  userId: "user-1",
  semesterId: "sem-2",
  schedules: [],
  materials: [],
  evaluations: [],
  createdAt: "2026-10-15T12:00:00.000Z",
  updatedAt: "2026-10-15T12:00:00.000Z",
};

const { load } = setup((url, options = {}) => {
  calls.push({ url, options });
  const isCopy = url.includes("/copy");
  const body = isCopy
    ? { success: true, data: { copied: 1, disciplines: [sampleDiscipline] }, message: "Disciplines copied" }
    : url.includes("/password")
      ? { success: true, data: null, message: "Password updated" }
      : { success: true, data: sampleSemester, message: "ok" };
  return Promise.resolve(
    new Response(JSON.stringify(body), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    }),
  );
});

const v = load("valibot");
const { routes } = load("@/api/routes");
const { semestersApi, usersApi } = load("@/api/resources");
const {
  createSemesterSchema,
  createSemesterRequestSchema,
  copyDisciplinesSchema,
} = load("@/schemas/dashboard/semester-schema");
const { changePasswordSchema } = load("@/schemas/dashboard/user-schema");
const { addMonthsISO, toISODate, formatISODate } = load("@/lib/date");

function lastCall() {
  return calls.at(-1);
}

test("RN13: criação de semestre exige nome e as duas datas", () => {
  assert.equal(
    v.safeParse(createSemesterSchema, { name: "2026.2" }).success,
    false,
  );
  assert.equal(
    v.safeParse(createSemesterSchema, { name: "", startDate: "2026-08-01", endDate: "2026-12-20" }).success,
    false,
  );
  assert.equal(
    v.safeParse(createSemesterSchema, { name: "2026.2", startDate: "2026-08-01", endDate: "2026-12-20" }).success,
    true,
  );
});

test("RN13: data de término anterior ao início é rejeitada com mensagem", () => {
  const result = v.safeParse(createSemesterSchema, {
    name: "2026.2",
    startDate: "2026-12-20",
    endDate: "2026-08-01",
  });
  assert.equal(result.success, false);
  assert.equal(
    result.issues[0]?.message,
    "A data de término não pode ser anterior à data de início.",
  );
  assert.equal(result.issues[0]?.path?.[0]?.key, "endDate");
});

test("RN14: payload de criação inclui o userId da sessão", () => {
  const result = v.safeParse(createSemesterRequestSchema, {
    name: "2027.1",
    startDate: "2027-02-01",
    endDate: "2027-06-30",
    isCurrent: true,
    userId: "user-1",
  });
  assert.equal(result.success, true);
  assert.equal(
    v.safeParse(createSemesterRequestSchema, {
      name: "2027.1",
      startDate: "2027-02-01",
      endDate: "2027-06-30",
    }).success,
    false,
  );
});

test("RN15: seleção de cópia não pode ser vazia quando enviada", () => {
  assert.equal(
    v.safeParse(copyDisciplinesSchema, { targetSemesterId: "sem-2" }).success,
    true,
  );
  assert.equal(
    v.safeParse(copyDisciplinesSchema, { targetSemesterId: "sem-2", disciplineIds: [] }).success,
    false,
  );
  assert.equal(
    v.safeParse(copyDisciplinesSchema, {
      targetSemesterId: "sem-2",
      disciplineIds: ["disc-1"],
      copySchedules: true,
    }).success,
    true,
  );
});

test("RN16: troca de senha exige senha atual e nova com 6 caracteres", () => {
  assert.equal(
    v.safeParse(changePasswordSchema, { currentPassword: "123", newPassword: "123456" }).success,
    false,
  );
  assert.equal(
    v.safeParse(changePasswordSchema, { currentPassword: "123456", newPassword: "12345" }).success,
    false,
  );
  assert.equal(
    v.safeParse(changePasswordSchema, { currentPassword: "123456", newPassword: "654321" }).success,
    true,
  );
});

test("RN17: semestersApi.copy envia POST para /semesters/:id/copy", async () => {
  calls.length = 0;
  const result = await semestersApi.copy("sem-1", {
    targetSemesterId: "sem-2",
    disciplineIds: ["disc-1"],
    copySchedules: true,
  });
  const call = lastCall();
  assert.equal(call.url, "http://api.example.test/semesters/sem-1/copy");
  assert.equal(call.options.method, "POST");
  assert.deepEqual(JSON.parse(call.options.body), {
    targetSemesterId: "sem-2",
    disciplineIds: ["disc-1"],
    copySchedules: true,
  });
  assert.equal(result.copied, 1);
  assert.equal(result.disciplines[0].name, "Cálculo I");
});

test("RN17: cópia sem seleção não envia disciplineIds", async () => {
  calls.length = 0;
  await semestersApi.copy("sem-1", { targetSemesterId: "sem-2" });
  const call = lastCall();
  assert.deepEqual(JSON.parse(call.options.body), {
    targetSemesterId: "sem-2",
    copySchedules: false,
  });
});

test("RN18: troca de senha envia PATCH para /users/me/password com Bearer", async () => {
  calls.length = 0;
  await usersApi.changePassword({ currentPassword: "senha-velha", newPassword: "senha-nova" });
  const call = lastCall();
  assert.equal(call.url, "http://api.example.test/users/me/password");
  assert.equal(call.options.method, "PATCH");
  assert.equal(call.options.headers.get("Authorization"), "Bearer test-token");
  assert.deepEqual(JSON.parse(call.options.body), {
    currentPassword: "senha-velha",
    newPassword: "senha-nova",
  });
});

test("RN19: rotas de semestre e senha seguem o contrato do backend", () => {
  assert.equal(routes.semesters.collection, "/semesters");
  assert.equal(routes.semesters.copy("abc"), "/semesters/abc/copy");
  assert.equal(routes.users.password, "/users/me/password");
});

test("RN20: sugestão de datas cobre o semestre e o helper formata em pt-BR", () => {
  const start = "2026-02-28";
  assert.equal(addMonthsISO(start, 6), "2026-08-28");
  // Mês mais curto: 31/01 + 1 mês vira 28/02
  assert.equal(addMonthsISO("2026-01-31", 1), "2026-02-28");
  assert.equal(formatISODate("2026-08-01T00:00:00.000Z"), "01/08/2026");
  assert.equal(formatISODate(null), "");
  assert.match(toISODate(new Date(2026, 7, 1)), /^2026-08-01$/);
});
