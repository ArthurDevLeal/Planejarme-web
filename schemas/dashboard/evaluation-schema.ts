import * as v from 'valibot';

export const createEvaluationSchema = v.object({
  title: v.pipe(v.string(), v.minLength(1), v.maxLength(150)),
  weight: v.optional(v.pipe(v.number(), v.minValue(0, 'O peso deve ser positivo'))),
  score: v.optional(v.pipe(v.number(), v.minValue(0))),
  date: v.string(),
  disciplineId: v.pipe(v.string(), v.minLength(1)),
});
export type CreateEvaluationInput = v.InferOutput<typeof createEvaluationSchema>;

export const updateEvaluationSchema = v.partial(
  v.omit(createEvaluationSchema, ['disciplineId'])
);
export type UpdateEvaluationInput = v.InferOutput<typeof updateEvaluationSchema>;

export const evaluationSchema = v.object({
  id: v.string(),
  title: v.string(),
  weight: v.number(),
  score: v.nullish(v.number()),
  date: v.string(),
  disciplineId: v.string(),
  createdAt: v.string(),
  updatedAt: v.string(),
});
export type Evaluation = v.InferOutput<typeof evaluationSchema>;

export const evaluationSummarySchema = v.object({
  evaluations: v.array(evaluationSchema),
  gradedCount: v.number(),
  totalWeight: v.number(),
  weightedScore: v.nullish(v.number()),
});
export type EvaluationSummary = v.InferOutput<typeof evaluationSummarySchema>;
