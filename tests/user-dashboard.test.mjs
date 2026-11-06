import assert from "node:assert/strict";
import { test } from "node:test";
import { setup } from "./helpers/runtime.mjs";

const react = { useMemo: (fn) => fn(), useRef: (current) => ({ current }), useEffect: () => {}, useCallback: (fn) => fn };
const context = { user: { id: "u" }, currentSemesterId: "s" };

function load(cache) {
  const keys = [];
  const writes = [];
  const swr = (key) => {
    if (key) keys.push(key);
    return { data: cache[key], error: undefined, isLoading: false, isValidating: false, mutate: async (...args) => writes.push([key, ...args]) };
  };
  const { load } = setup(() => { throw new Error("Unexpected request"); }, {
    react,
    swr: { __esModule: true, default: swr, useSWRConfig: () => ({ mutate: async () => {} }) },
    "swr/mutation": { __esModule: true, default: () => ({}) },
  });
  return { hook: load("@/hooks/use-user-dashboard").useUserDashboard, keys, writes };
}

const disciplinesKey = "/users/me/disciplines?semesterId=s&include=evaluations";
const tasksKey = "/users/me/tasks?semesterId=s";

test("tela sem tarefas não busca tarefas", () => {
  const { hook, keys } = load({ "/users/me/context": context, [disciplinesKey]: [] });
  const { dashboard } = hook({ include: ["evaluations"] });
  assert.deepEqual(keys, ["/users/me/context", disciplinesKey]);
  assert.equal(dashboard.tasks.length, 0);
});

test("buscas por semestre esperam o contexto e a tela só monta com tudo", () => {
  const { hook, keys } = load({});
  const result = hook({ tasks: true });
  assert.deepEqual(keys, ["/users/me/context"]);
  assert.equal(result.dashboard, undefined);
  assert.equal(result.isLoading, true);
});

test("semestre escolhido na tela vale sobre o atual", () => {
  const { hook, keys } = load({ "/users/me/context": context });
  hook({ semesterId: "antigo" });
  assert.ok(keys.includes("/users/me/disciplines?semesterId=antigo"));
});

test("salvamento confirmado grava em cada busca", async () => {
  const { hook, writes } = load({ "/users/me/context": context, [disciplinesKey]: [{ id: "d" }], [tasksKey]: [] });
  const { refetch } = hook({ include: ["evaluations"], tasks: true });
  await refetch((current) => ({ ...current, tasks: [{ id: "t" }] }), { revalidate: false });
  assert.deepEqual(writes.find(([key]) => key === tasksKey)[1], [{ id: "t" }]);
  assert.deepEqual(writes.find(([key]) => key === disciplinesKey)[1], [{ id: "d" }]);
});
