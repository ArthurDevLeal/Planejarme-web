import { serializedDateSchema } from "./shared-schema";
import { scheduleSchema } from "./schedule-schema";
import { materialSchema } from "./material-schema";
import { evaluationSchema } from "./evaluation-schema";
import * as v from "valibot";

export const createDisciplineSchema = v.object({
  name: v.pipe(v.string(), v.minLength(1), v.maxLength(150)),
  professor: v.optional(v.pipe(v.string(), v.maxLength(150))),
  classroom: v.optional(v.pipe(v.string(), v.maxLength(100))),
  workloadHours: v.pipe(
    v.pipe(v.number(), v.finite()),
    v.integer(),
    v.minValue(1),
  ),
  absences: v.optional(
    v.pipe(v.pipe(v.number(), v.finite()), v.integer(), v.minValue(0)),
  ),
  gradingSystem: v.optional(
    v.pipe(v.string(), v.minLength(1), v.maxLength(50)),
  ),
  userId: v.pipe(v.string(), v.minLength(1)),
});
export type CreateDisciplineInput = v.InferOutput<
  typeof createDisciplineSchema
>;

export const updateDisciplineSchema = v.partial(
  v.omit(createDisciplineSchema, ["userId"]),
);
export type UpdateDisciplineInput = v.InferOutput<
  typeof updateDisciplineSchema
>;

export const scheduleSummarySchema = scheduleSchema;
export const materialSummarySchema = materialSchema;

export const disciplineSchema = v.object({
  id: v.string(),
  name: v.string(),
  professor: v.nullable(v.string()),
  classroom: v.nullable(v.string()),
  workloadHours: v.pipe(v.number(), v.finite()),
  absences: v.pipe(v.number(), v.finite()),
  gradingSystem: v.string(),
  userId: v.string(),
  schedules: v.optional(v.array(scheduleSummarySchema)),
  materials: v.optional(v.array(materialSummarySchema)),
  evaluations: v.optional(v.array(evaluationSchema)),
  createdAt: serializedDateSchema,
  updatedAt: serializedDateSchema,
});
export type Discipline = v.InferOutput<typeof disciplineSchema>;
