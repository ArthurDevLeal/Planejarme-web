import assert from "node:assert/strict";
import { test } from "node:test";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import ts from "typescript";
import * as v from "valibot";
import { setup } from "./helpers/runtime.mjs";

const backendRoot = fileURLToPath(
  new URL("../../planejarme-api/", import.meta.url),
);
const backendRequire = createRequire(path.join(backendRoot, "package.json"));
const backendCache = new Map();

function resolveBackendModule(fromFile, name) {
  const base = path.resolve(path.dirname(fromFile), name);
  const candidates = [base, `${base}.ts`, path.join(base, "index.ts")];
  const found = candidates.find((candidate) => fs.existsSync(candidate));
  return found ?? `${base}.ts`;
}

function backendSchema(file) {
  if (backendCache.has(file)) return backendCache.get(file);
  const source = ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  }).outputText;
  const testModule = { exports: {} };
  vm.runInNewContext(source, {
    module: testModule,
    exports: testModule.exports,
    require: (name) =>
      name.startsWith(".")
        ? backendSchema(resolveBackendModule(file, name))
        : backendRequire(name),
  });
  backendCache.set(file, testModule.exports);
  return testModule.exports;
}

const stamp = "2026-10-09T12:00:00.000Z";
const records = {
  users: {
    id: "u1",
    name: "Teste",
    email: "test@example.com",
    phone: null,
    course: null,
    institution: null,
    passingScore: 7,
    maxAbsencePct: 25,
    createdAt: stamp,
    updatedAt: stamp,
  },
  disciplines: {
    id: "d1",
    name: "Cálculo",
    professor: null,
    classroom: null,
    workloadHours: 60,
    absences: 0,
    gradingSystem: "ARITHMETIC",
    userId: "u1",
    createdAt: stamp,
    updatedAt: stamp,
  },
  evaluations: {
    id: "e1",
    title: "P1",
    weight: 1,
    score: null,
    date: stamp,
    disciplineId: "d1",
    createdAt: stamp,
    updatedAt: stamp,
  },
  tasks: {
    id: "t1",
    title: "Estudar",
    dueDate: stamp,
    priority: "MEDIUM",
    status: "PENDING",
    completedAt: null,
    userId: "u1",
    disciplineId: null,
    createdAt: stamp,
    updatedAt: stamp,
  },
  schedules: {
    id: "s1",
    dayOfWeek: 2,
    startTime: "08:00",
    endTime: "10:00",
    disciplineId: "d1",
  },
  materials: {
    id: "m1",
    title: "Livro",
    type: "LINK",
    url: "https://example.com",
    fileSizeMb: null,
    disciplineId: null,
    createdAt: stamp,
  },
  inboxItems: {
    id: "i1",
    title: null,
    content: "Anotação",
    type: "TEXT",
    fileUrl: null,
    userId: "u1",
    createdAt: stamp,
  },
  notifications: {
    id: "n1",
    title: "Lembrete",
    message: "Prova amanhã",
    type: "INFO",
    read: false,
    userId: "u1",
    createdAt: stamp,
  },
};
const input = {
  users: { name: "Teste", email: "test@example.com", password: "abcdef" },
  disciplines: { name: "Cálculo", workloadHours: 60, userId: "u1" },
  evaluations: { title: "P1", weight: 1, date: stamp, disciplineId: "d1" },
  tasks: { title: "Estudar", dueDate: stamp, userId: "u1" },
  schedules: {
    dayOfWeek: 2,
    startTime: "08:00",
    endTime: "10:00",
    disciplineId: "d1",
  },
  materials: { title: "Livro", type: "LINK", url: "https://example.com" },
  inboxItems: { content: "Anotação", type: "TEXT", userId: "u1" },
  notifications: {
    title: "Lembrete",
    message: "Prova amanhã",
    type: "INFO",
    userId: "u1",
  },
};
const domains = [
  ["users", "user", "User"],
  ["disciplines", "discipline", "Discipline"],
  ["evaluations", "evaluation", "Evaluation"],
  ["tasks", "task", "Task"],
  ["schedules", "schedule", "Schedule"],
  ["materials", "material", "Material"],
  ["inboxItems", "inbox-item", "InboxItem"],
  ["notifications", "notification", "Notification"],
];
const envelope = (data) =>
  new Response(JSON.stringify({ success: true, data, message: "Success" }));

for (const [resource, file, title] of domains) {
  for (const operation of ["get", "list", "create", "update", "remove"]) {
    test(`${resource}.${operation}: método, corpo e retorno seguem o contrato`, async () => {
      let calls = 0;
      const runtime = setup(async (url, options) => {
        calls++;
        assert.match(url, /http:\/\/api.example.test\//);
        const expected = {
          get: undefined,
          list: undefined,
          create: "POST",
          update: "PUT",
          remove: "DELETE",
        };
        assert.equal(options.method, expected[operation]);
        if (operation === "create" || operation === "update") {
          const schemas = backendSchema(
            path.join(backendRoot, `src/schemas/${file}-schema.ts`),
          );
          assert.ok(
            schemas[
              `${operation === "create" ? "Create" : "Update"}${title}Schema`
            ].safeParse(JSON.parse(options.body)).success,
          );
        }
        if (resource === "users" && operation === "create")
          assert.equal(options.headers.get("Authorization"), null);
        return envelope(
          operation === "remove"
            ? null
            : operation === "list"
              ? [records[resource]]
              : records[resource],
        );
      });
      const api = runtime.load("@/api/resources")[resource + "Api"];
      const routes = runtime.load("@/api/routes").routes[resource];
      const result =
        operation === "create"
          ? await api.create(input[resource])
          : operation === "update"
            ? await api.update("id", {})
            : operation === "remove"
              ? await api.remove("id")
              : await api[operation](routes.byId("id"));
      assert.equal(calls, 1);
      assert.equal(
        operation === "remove"
          ? result
          : operation === "list"
            ? result[0].id
            : result.id,
        operation === "remove" ? null : records[resource].id,
      );
    });
  }

  test(`${resource}: inputs inválidos coincidem com o backend`, () => {
    const runtime = setup();
    const schemas = runtime.load(`@/schemas/dashboard/${file}-schema`);
    const backend = backendSchema(
      path.join(backendRoot, `src/schemas/${file}-schema.ts`),
    );
    const singular = title[0].toLowerCase() + title.slice(1);
    for (const payload of [
      {},
      { ...input[resource], title: 123, name: 123 },
      input[resource],
    ]) {
      assert.equal(
        v.safeParse(schemas[`create${title}Schema`], payload).success,
        backend[`Create${title}Schema`].safeParse(payload).success,
        singular,
      );
    }
  });
}

test("peso zero, datas inválidas e números infinitos não são enviados", async () => {
  let calls = 0;
  const runtime = setup(async () => {
    calls++;
    return envelope(null);
  });
  const { evaluationsApi, tasksApi, disciplinesApi } =
    runtime.load("@/api/resources");
  for (const action of [
    () => evaluationsApi.create({ ...input.evaluations, weight: 0 }),
    () => evaluationsApi.create({ ...input.evaluations, date: "invalid" }),
    () => tasksApi.create({ ...input.tasks, dueDate: "invalid" }),
    () =>
      disciplinesApi.create({ ...input.disciplines, workloadHours: Infinity }),
    () => tasksApi.remove(""),
  ]) {
    assert.throws(action, (error) => error.errorCode === "INVALID_DATA");
  }
  assert.equal(calls, 0);
});

test("resposta incompatível vira ApiException em vez de ValibotError", async () => {
  const runtime = setup(async () => envelope({ id: "d1" }));
  await assert.rejects(
    runtime.load("@/api/resources").disciplinesApi.get("/disciplines/d1"),
    (error) => error.errorCode === "INVALID_RESPONSE",
  );
});

test("dashboard preserva avaliações, relações e configurações do usuário", async () => {
  const user = Object.fromEntries(
    Object.entries(records.users).filter(
      ([key]) => !["createdAt", "updatedAt"].includes(key),
    ),
  );
  const disciplines = [
    {
      ...records.disciplines,
      evaluations: [records.evaluations],
      schedules: [records.schedules],
    },
  ];
  const tasks = [{ ...records.tasks, discipline: { id: "d1", name: "Cálculo" } }];
  const responses = { "/users/me/context": { user }, "/users/me/disciplines?semesterId=s": disciplines, "/users/me/tasks?semesterId=s": tasks };
  const runtime = setup(async (url) => envelope(responses[new URL(url).pathname + new URL(url).search]));
  const { usersApi } = runtime.load("@/api/resources");
  const { routes } = runtime.load("@/api/routes");
  const result = {
    ...(await usersApi.context(routes.users.context)),
    disciplines: await usersApi.disciplines(routes.users.disciplines("s")),
    tasks: await usersApi.tasks(routes.users.tasks("s")),
  };
  assert.equal(routes.users.disciplines("s", ["schedules", "evaluations"]), "/users/me/disciplines?semesterId=s&include=schedules,evaluations");
  assert.equal(result.disciplines[0].evaluations[0].id, "e1");
  assert.equal(result.disciplines[0].schedules[0].id, "s1");
  assert.equal(result.tasks[0].discipline.name, "Cálculo");
  assert.equal(result.user.passingScore, 7);
});

test("operações especiais usam PATCH e resumo aceita média null", async () => {
  const runtime = setup(async (url, options) => {
    if (url.endsWith("/summary"))
      return envelope({
        evaluations: [],
        gradedCount: 0,
        totalWeight: 0,
        weightedScore: null,
      });
    assert.equal(options.method, "PATCH");
    return envelope(
      url.endsWith("/complete") ? records.tasks : records.notifications,
    );
  });
  const api = runtime.load("@/api/resources");
  assert.equal((await api.tasksApi.complete("t1")).id, "t1");
  assert.equal((await api.notificationsApi.markAsRead("n1")).id, "n1");
  assert.equal(
    (await api.evaluationsApi.summary("/evaluations/discipline/d1/summary"))
      .weightedScore,
    null,
  );
});

test("identificadores são codificados como um único segmento", () => {
  const { routes } = setup().load("@/api/routes");
  assert.equal(routes.tasks.byId("id/with?query"), "/tasks/id%2Fwith%3Fquery");
});

for (const [resource] of domains) {
  test(`${resource}: cache inclui dashboard e evita prefixos parecidos`, () => {
    const runtime = setup();
    const { affectedCacheKey } = runtime.load("@/api/invalidate");
    const prefix = runtime.load("@/api/routes").routes[resource].collection;
    assert.equal(affectedCacheKey(resource, prefix + "/id"), true);
    assert.equal(affectedCacheKey(resource, "/users/me/disciplines?semesterId=s"), true);
    assert.equal(affectedCacheKey(resource, prefix + "-other/id"), false);
    assert.equal(affectedCacheKey(resource, null), false);
  });
}

test("excluir disciplina revalida recursos ligados por cascata ou relação", () => {
  const { affectedCacheKey } = setup().load("@/api/invalidate");
  for (const resource of ["evaluations", "schedules", "materials", "tasks"]) {
    assert.equal(affectedCacheKey("disciplines", `/${resource}/id`), true);
  }
  assert.equal(affectedCacheKey("tasks", "/users/u1"), false);
});

test("Headers e arrays de headers fornecidos pelo consumidor são preservados", async () => {
  const runtime = setup(async (_url, options) => {
    assert.equal(options.headers.get("X-Test"), "value");
    assert.equal(options.headers.get("Authorization"), "custom-token");
    return envelope(null);
  });
  await runtime.apiClient("/test", {
    headers: new Headers({ "X-Test": "value", Authorization: "custom-token" }),
  });
  await runtime.apiClient("/test", {
    headers: [
      ["X-Test", "value"],
      ["Authorization", "custom-token"],
    ],
  });
});

test("link da turma: dono cria, revoga e lê; prévia é pública e import é logado", async () => {
  const calls = [];
  const preview = {
    disciplineName: "Cálculo II", ownerFirstName: "Arthur", professor: null, classroom: "B12", workloadHours: 60,
    color: 2, icon: null, schedules: [{ dayOfWeek: 1, startTime: "08:00", endTime: null }],
    evaluations: [{ title: "P1", weight: 2, date: "2026-10-09", kind: "REGULAR" }],
    gradingSystem: "ARITHMETIC", passingScore: 7, maxAbsencePct: 25, hasFinalExam: false,
    finalMinAverage: null, finalPassingScore: null, finalExamWeight: null,
    ruleText: "Média 7.", importCount: 0, ownerReferralCode: null,
  };
  const runtime = setup(async (url, options) => {
    const { pathname } = new URL(url);
    calls.push([options.method ?? "GET", pathname, options.headers.get("Authorization")]);
    if (pathname.startsWith("/public/class/")) return envelope(preview);
    if (pathname.endsWith("/import")) return envelope({ disciplineId: "d2", alreadyImported: false });
    if (options.method === "DELETE") return envelope(null);
    return envelope(options.method === "POST" ? { token: "tok", importCount: 0, createdAt: stamp } : null);
  });
  const { classTemplatesApi } = runtime.load("@/api/resources");
  const { routes } = runtime.load("@/api/routes");
  const { affectedCacheKey } = runtime.load("@/api/invalidate");

  assert.equal(await classTemplatesApi.get(routes.disciplines.classTemplate("d1")), null);
  assert.equal((await classTemplatesApi.create("d1")).token, "tok");
  assert.equal(await classTemplatesApi.revoke("d1"), null);
  assert.equal((await classTemplatesApi.preview(routes.classTemplates.preview("a/b"))).disciplineName, "Cálculo II");
  assert.deepEqual(await classTemplatesApi.import("tok"), { disciplineId: "d2", alreadyImported: false });

  assert.deepEqual(calls.map(([method, pathname]) => `${method} ${pathname}`), [
    "GET /disciplines/d1/class-template",
    "POST /disciplines/d1/class-template",
    "DELETE /disciplines/d1/class-template",
    "GET /public/class/a%2Fb",
    "POST /class/tok/import",
  ]);
  assert.equal(calls[3][2], null, "a prévia não manda o token de quem visita");
  assert.ok(calls[4][2], "o import manda o token");
  assert.equal(affectedCacheKey("disciplines", routes.disciplines.classTemplate("d1")), true);
});
