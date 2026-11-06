import assert from "node:assert/strict";
import { test } from "node:test";
import { setup } from "./helpers/runtime.mjs";

// Os módulos dos hooks são reais; SWR é isolado para conferir keys, callbacks
// e invalidação sem adicionar um ambiente DOM à suíte de contratos.
function hookRuntime(fetch) {
  const queries = [];
  const mutations = [];
  const invalidations = [];
  const navigation = [];
  const mutate = async (...args) => {
    invalidations.push(args);
  };
  const runtime = setup(fetch, {
    swr: {
      __esModule: true,
      default: (key, fetcher, options) => {
        queries.push({ key, fetcher, options });
        return {
          data: undefined,
          error: undefined,
          isLoading: !!key,
          isValidating: false,
          mutate,
        };
      },
      useSWRConfig: () => ({ mutate }),
    },
    "swr/mutation": {
      __esModule: true,
      default: (key, fetcher, options) => {
        mutations.push({ key, fetcher, options });
        return {
          data: undefined,
          error: undefined,
          isMutating: false,
          reset: () => {},
          trigger: async (arg) => {
            const result = await fetcher(key, { arg });
            options.onSuccess?.(result);
            return result;
          },
        };
      },
    },
    "next/navigation": {
      useRouter: () => ({ push: (url) => navigation.push(url) }),
    },
  });
  return { ...runtime, queries, mutations, invalidations, navigation };
}

const queries = [
  ["user", "useUser", "/users/id", "user"],
  ["disciplines", "useDisciplines", "/disciplines/user/id", "disciplines"],
  ["disciplines", "useDiscipline", "/disciplines/id", "discipline"],
  ["tasks", "useTasks", "/tasks/user/id", "tasks"],
  ["tasks", "usePendingTasks", "/tasks/user/id/pending", "tasks"],
  ["tasks", "useTask", "/tasks/id", "task"],
  [
    "evaluations",
    "useEvaluations",
    "/evaluations/discipline/id",
    "evaluations",
  ],
  [
    "evaluations",
    "useEvaluationSummary",
    "/evaluations/discipline/id/summary",
    "summary",
  ],
  ["evaluations", "useEvaluation", "/evaluations/id", "evaluation"],
  ["schedules", "useSchedulesByUser", "/schedules/user/id", "schedules"],
  [
    "schedules",
    "useSchedulesByDiscipline",
    "/schedules/discipline/id",
    "schedules",
  ],
  ["schedules", "useSchedule", "/schedules/id", "schedule"],
  ["materials", "useMaterialsByUser", "/materials/user/id", "materials"],
  [
    "materials",
    "useMaterialsByDiscipline",
    "/materials/discipline/id",
    "materials",
  ],
  ["materials", "useMaterial", "/materials/id", "material"],
  ["inbox-items", "useInboxItems", "/inbox-items/user/id", "inboxItems"],
  ["inbox-items", "useInboxItem", "/inbox-items/id", "inboxItem"],
  [
    "notifications",
    "useNotifications",
    "/notifications/user/id",
    "notifications",
  ],
  [
    "notifications",
    "useUnreadNotifications",
    "/notifications/user/id/unread",
    "notifications",
  ],
  ["notifications", "useNotification", "/notifications/id", "notification"],
];

for (const [file, name, key, property] of queries) {
  test(`${name}: key correta, estados uniformes e consulta condicional`, () => {
    const runtime = hookRuntime();
    const hook = runtime.load(`@/hooks/use-${file}`)[name];
    const result = hook("id");
    assert.equal(runtime.queries[0].key, key);
    assert.ok(Object.hasOwn(result, property));
    for (const state of ["error", "isLoading", "isValidating", "refetch"])
      assert.ok(Object.hasOwn(result, state));
    hook(undefined);
    hook(null);
    hook("   ");
    assert.ok(runtime.queries.slice(1).every((query) => query.key === null));
  });
}

test("retry não repete erros de dados, permissão ou contrato", () => {
  const runtime = hookRuntime();
  runtime.load("@/hooks/use-tasks").useTasks("id");
  const { shouldRetryOnError, errorRetryCount } = runtime.queries[0].options;
  assert.equal(errorRetryCount, 2);
  for (const status of [400, 401, 403, 404, 409, 422, 429]) {
    assert.equal(
      shouldRetryOnError(new runtime.ApiException("error", status)),
      false,
    );
  }
  for (const status of [0, 408, 500, 503])
    assert.equal(
      shouldRetryOnError(new runtime.ApiException("error", status)),
      true,
    );
  assert.equal(
    shouldRetryOnError(
      new runtime.ApiException("error", 0, "INVALID_RESPONSE"),
    ),
    false,
  );
});

test("useDeleteTask usa DELETE, valida null e invalida cache do provider ativo", async () => {
  const runtime = hookRuntime(async (url, options) => {
    assert.equal(url, "http://api.example.test/tasks/id");
    assert.equal(options.method, "DELETE");
    return new Response(JSON.stringify({ success: true, data: null }));
  });
  const result = runtime.load("@/hooks/use-tasks").useDeleteTask("id");
  assert.equal(await result.deleteTask(), null);
  const filter = runtime.invalidations[0][0];
  assert.equal(filter("/tasks/user/id/pending"), true);
  assert.equal(filter("/users/me/disciplines?semesterId=s&include=schedules"), true);
  assert.equal(filter("/users/me/tasks?semesterId=s"), true);
  assert.equal(filter("/users/me/context"), true);
  assert.equal(filter("/materials/id"), false);
  assert.equal(runtime.mutations[0].options.populateCache, false);
});

test("mutação com erro não invalida cache e preserva ApiException", async () => {
  const runtime = hookRuntime(
    async () =>
      new Response(
        JSON.stringify({ success: false, errorCode: "TASK_NOT_FOUND" }),
        { status: 404 },
      ),
  );
  const result = runtime.load("@/hooks/use-tasks").useDeleteTask("id");
  await assert.rejects(
    result.deleteTask(),
    (error) =>
      error instanceof runtime.ApiException &&
      error.errorCode === "TASK_NOT_FOUND",
  );
  assert.equal(runtime.invalidations.length, 0);
});

test("login limpa o cache do provider e grava o token; logout limpa e navega", async () => {
  const runtime = hookRuntime(async (_url, options) => {
    assert.equal(options.headers.get("Authorization"), null);
    return new Response(
      JSON.stringify({ success: true, data: { token: "new-token" } }),
    );
  });
  const hooks = runtime.load("@/hooks/use-auth");
  assert.equal(
    await hooks
      .useSignIn()
      .signIn({ email: "test@example.com", password: "abcdef" }),
    "new-token",
  );
  assert.equal(runtime.tokens.value, "new-token");
  assert.equal(runtime.invalidations[0][0]("/tasks/user/old-user"), true);
  assert.equal(runtime.invalidations[0][2].revalidate, false);
  await hooks.useSignOut().signOut();
  assert.equal(runtime.tokens.removed, 1);
  assert.deepEqual(runtime.navigation, ["/auth/login"]);
});

test("API pública dos hooks mantém nomes e flags das mutações", () => {
  const runtime = hookRuntime();
  const resourceNames = [
    ["user", "User"],
    ["disciplines", "Discipline"],
    ["tasks", "Task"],
    ["evaluations", "Evaluation"],
    ["schedules", "Schedule"],
    ["materials", "Material"],
    ["inbox-items", "InboxItem"],
    ["notifications", "Notification"],
  ];
  for (const [file, title] of resourceNames) {
    const hooks = runtime.load(`@/hooks/use-${file}`);
    for (const [verb, flag] of [
      ["Create", "Creating"],
      ["Update", "Updating"],
      ["Delete", "Deleting"],
    ]) {
      const result = hooks[`use${verb}${title}`]("id");
      assert.equal(typeof result[verb.toLowerCase() + title], "function");
      assert.equal(typeof result[`is${flag}`], "boolean");
      assert.equal(typeof result.reset, "function");
    }
  }
  const read = runtime
    .load("@/hooks/use-notifications")
    .useMarkNotificationAsRead("id");
  assert.equal(typeof read.isMarkingAsRead, "boolean");
  assert.equal(
    typeof runtime.load("@/hooks/use-tasks").useCompleteTask("id").isCompleting,
    "boolean",
  );
});
