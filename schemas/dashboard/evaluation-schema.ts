import { serializedDateSchema } from "./shared-schema";
import { dateStringSchema } from "./shared-schema";
import * as v from "valibot";

export const createEvaluationSchema = v.object({
  title: v.pipe(v.string(), v.minLength(1), v.maxLength(150)),
  weight: v.optional(
    v.pipe(
      v.pipe(v.number(), v.finite()),
      v.check((value) => value > 0, "O peso deve ser maior que zero."),
    ),
  ),
  score: v.optional(v.pipe(v.pipe(v.number(), v.finite()), v.minValue(0), v.maxValue(10))),
  date: dateStringSchema,
  kind: v.optional(v.picklist(["REGULAR", "FINAL"])),
  disciplineId: v.pipe(v.string(), v.minLength(1)),
});
export type CreateEvaluationInput = v.InferOutput<
  typeof createEvaluationSchema
>;

export const updateEvaluationSchema = v.partial(
  v.omit(createEvaluationSchema, ["disciplineId"]),
);
export type UpdateEvaluationInput = v.InferOutput<
  typeof updateEvaluationSchema
>;

export const evaluationSchema = v.object({
  id: v.string(),
  title: v.string(),
  weight: v.pipe(v.number(), v.finite()),
  score: v.nullable(v.pipe(v.number(), v.finite())),
  date: serializedDateSchema,
  kind: v.optional(v.picklist(["REGULAR", "FINAL"]), "REGULAR"),
  disciplineId: v.string(),
  createdAt: serializedDateSchema,
  updatedAt: serializedDateSchema,
});
export type Evaluation = v.InferOutput<typeof evaluationSchema>;

export const evaluationSummarySchema = v.object({
  evaluations: v.array(evaluationSchema),
  gradedCount: v.pipe(v.number(), v.finite()),
  totalWeight: v.pipe(v.number(), v.finite()),
  weightedScore: v.nullable(v.pipe(v.number(), v.finite())),
  plannedWeight: v.optional(v.pipe(v.number(), v.finite())),
  weightStatus: v.optional(v.nullable(v.picklist(["COMPLETE", "INCOMPLETE", "EXCEEDED"]))),
});
export type EvaluationSummary = v.InferOutput<typeof evaluationSummarySchema>;
