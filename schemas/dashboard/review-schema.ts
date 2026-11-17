import * as v from "valibot";

export const reviewSessionSchema = v.object({
  evaluationId: v.string(),
  evaluationTitle: v.string(),
  evaluationDate: v.string(),
  disciplineId: v.string(),
  disciplineName: v.string(),
  day: v.string(),
  done: v.boolean(),
});
export type ReviewSession = v.InferOutput<typeof reviewSessionSchema>;

export const reviewsSchema = v.object({ sessions: v.array(reviewSessionSchema) });
export const reviewDoneSchema = v.object({ done: v.boolean() });
