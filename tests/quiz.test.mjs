import assert from "node:assert/strict";
import { test } from "node:test";
import { setup } from "./helpers/runtime.mjs";

const { load } = setup(() => { throw new Error("Unexpected request"); });
const { nearestQuizOffer, quizOfferWhen, formatQuizScore } = load("@/lib/quiz-offer");
const { affectedCacheKey } = load("@/api/invalidate");
const today = "2026-11-16";
const evaluation = (id, day, score = null) => ({ id, title: id, date: `${day}T15:00:00Z`, score });

test("oferta pega a prova sem nota mais próxima entre hoje e 7 dias", () => {
  const list = [evaluation("longe", "2026-11-24"), evaluation("p2", "2026-11-21"), evaluation("p1", "2026-11-18", 7), evaluation("ontem", "2026-11-15"), evaluation("limite", "2026-11-23")];
  assert.equal(nearestQuizOffer(list, today)?.id, "p2");
  assert.equal(nearestQuizOffer([evaluation("hoje", today)], today)?.id, "hoje");
  assert.equal(nearestQuizOffer([list[0], list[2], list[3]], today), null);
});
test("texto do prazo e nota com vírgula", () => {
  assert.equal(quizOfferWhen(`${today}T22:00:00Z`, today), "hoje");
  assert.equal(quizOfferWhen("2026-11-17T15:00:00Z", today), "amanhã");
  assert.equal(quizOfferWhen("2026-11-21T15:00:00Z", today), "em 5 dias");
  assert.equal(formatQuizScore(7.5), "7,5");
});
test("invalidar simulados alcança a lista filtrada por disciplina", () => {
  assert.equal(affectedCacheKey("quizzes", "/quizzes?disciplineId=d1"), true);
  assert.equal(affectedCacheKey("quizzes", "/quizzes/q1"), true);
  assert.equal(affectedCacheKey("quizzes", "/evaluations/x"), false);
});
