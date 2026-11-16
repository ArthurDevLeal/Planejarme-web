import { serializedDateSchema } from "./shared-schema";
import { scheduleSchema } from "./schedule-schema";
import { materialSchema } from "./material-schema";
import { evaluationSchema } from "./evaluation-schema";
import * as v from "valibot";
import type { DisciplineStatusPayload } from "@/lib/approval";

const nullableGrade = v.optional(v.nullable(v.pipe(v.number(), v.finite(), v.minValue(0), v.maxValue(10))));

/** Regra de aprovação da disciplina; nulo herda o padrão do usuário. */
export const disciplineRuleSchema = v.object({
  passingScore: nullableGrade,
  maxAbsencePct: v.optional(v.nullable(v.pipe(v.number(), v.finite(), v.minValue(0), v.maxValue(100)))),
  hasFinalExam: v.optional(v.nullable(v.boolean())),
  finalMinAverage: nullableGrade,
  finalPassingScore: nullableGrade,
  finalExamWeight: v.optional(v.nullable(v.pipe(v.number(), v.finite(), v.minValue(0.05), v.maxValue(1)))),
});
export type DisciplineRule = v.InferOutput<typeof disciplineRuleSchema>;

const baseCreateDisciplineSchema = v.object({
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
  color: v.optional(v.nullable(v.pipe(v.number(), v.integer(), v.minValue(0), v.maxValue(5)))),
  icon: v.optional(v.nullable(v.pipe(v.string(), v.maxLength(40)))),
  ...disciplineRuleSchema.entries,
  userId: v.optional(v.pipe(v.string(), v.minLength(1))),
  days: v.optional(v.pipe(v.array(v.pipe(v.number(), v.integer(), v.minValue(0), v.maxValue(6))), v.minLength(1))),
  startTime: v.optional(v.pipe(v.string(), v.maxLength(20))),
  endTime: v.optional(v.pipe(v.string(), v.maxLength(20))),
  schedules: v.optional(
    v.array(
      v.object({
        dayOfWeek: v.pipe(v.number(), v.integer(), v.minValue(0), v.maxValue(6)),
        startTime: v.optional(v.nullable(v.pipe(v.string(), v.maxLength(20)))),
        endTime: v.optional(v.nullable(v.pipe(v.string(), v.maxLength(20)))),
      }),
    ),
  ),
});

export const createDisciplineSchema = v.pipe(
  baseCreateDisciplineSchema,
  v.forward(
    v.check(
      (data) => data.absences === undefined || data.absences <= data.workloadHours,
      "O número de faltas não pode ultrapassar a carga horária total.",
    ),
    ["absences"],
  ),
);
export type CreateDisciplineInput = v.InferOutput<
  typeof createDisciplineSchema
>;

export const updateDisciplineSchema = v.pipe(
  v.partial(v.omit(baseCreateDisciplineSchema, ["userId", "days"])),
  v.forward(
    v.check(
      (data) =>
        data.absences === undefined ||
        data.workloadHours === undefined ||
        data.absences <= data.workloadHours,
      "O número de faltas não pode ultrapassar a carga horária total.",
    ),
    ["absences"],
  ),
);
export type UpdateDisciplineInput = v.InferOutput<
  typeof updateDisciplineSchema
>;

export const scheduleSummarySchema = v.object({
  ...scheduleSchema.entries,
  attendances: v.optional(v.array(v.object({ id: v.string(), scheduleId: v.string(), date: v.string(), attended: v.boolean() }))),
});
export const materialSummarySchema = materialSchema;

export const disciplineSchema = v.object({
  id: v.string(),
  name: v.string(),
  professor: v.nullable(v.string()),
  classroom: v.nullable(v.string()),
  workloadHours: v.pipe(v.number(), v.finite()),
  absences: v.pipe(v.number(), v.finite()),
  manualAbsences: v.optional(v.pipe(v.number(), v.finite())),
  scheduleAbsences: v.optional(v.pipe(v.number(), v.finite())),
  gradingSystem: v.string(),
  color: v.optional(v.nullable(v.number())),
  icon: v.optional(v.nullable(v.string())),
  ...disciplineRuleSchema.entries,
  importedFromTemplateId: v.optional(v.nullable(v.string())),
  // Situação calculada pela API (lib/approval.ts); só vem quando a lista inclui avaliações e horários.
  status: v.optional(
    v.custom<DisciplineStatusPayload>(
      (value) => typeof value === "object" && value !== null && typeof (value as { verdict?: unknown }).verdict === "string",
      "Situação da disciplina inválida.",
    ),
  ),
  userId: v.string(),
  semesterId: v.optional(v.nullable(v.string())),
  schedules: v.optional(v.array(scheduleSummarySchema)),
  materials: v.optional(v.array(materialSummarySchema)),
  evaluations: v.optional(v.array(evaluationSchema)),
  createdAt: serializedDateSchema,
  updatedAt: serializedDateSchema,
});
export type Discipline = v.InferOutput<typeof disciplineSchema>;
