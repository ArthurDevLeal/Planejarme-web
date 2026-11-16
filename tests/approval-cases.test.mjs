import assert from "node:assert/strict";
import { test } from "node:test";
import fs from "node:fs";
import { setup } from "./helpers/runtime.mjs";

// Mesmos casos de planejarme-api/tests/approval-cases.json: a cópia de lib/approval.ts não pode divergir da API.
const cases = JSON.parse(fs.readFileSync(new URL("./fixtures/approval-cases.json", import.meta.url), "utf8"));
const { load } = setup(() => {
  throw new Error("Unexpected request");
});
const { computeStatus, resolveRule } = load("@/lib/approval");
const defaults = { passingScore: 7, maxAbsencePct: 25 };

for (const c of cases) {
  test(`approval: ${c.name}`, () => {
    const { rule, ...rest } = c.input;
    const status = computeStatus({ ...rest, rule: resolveRule(rule, defaults) });
    for (const [key, expected] of Object.entries(c.expect)) {
      const actual = key === "neededOnNext" ? (status.neededOnNext?.needed ?? null) : status[key];
      if (typeof expected === "number" && typeof actual === "number") {
        assert.ok(Math.abs(actual - expected) < 1e-9, `${key}: ${actual} !== ${expected}`);
      } else {
        assert.deepEqual(actual, expected, key);
      }
    }
  });
}

test("lib/approval.ts é cópia idêntica da API", { skip: !fs.existsSync(new URL("../../planejarme-api/src/domain/approval.ts", import.meta.url)) }, () => {
  const web = fs.readFileSync(new URL("../lib/approval.ts", import.meta.url), "utf8").replace(/\r\n/g, "\n");
  const api = fs.readFileSync(new URL("../../planejarme-api/src/domain/approval.ts", import.meta.url), "utf8").replace(/\r\n/g, "\n");
  assert.equal(web, api);
});
