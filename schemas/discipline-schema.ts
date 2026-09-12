import * as v from 'valibot';

export const createDisciplineSchema = v.object({
  name: v.pipe(v.string(), v.minLength(1), v.maxLength(150)),
  professor: v.optional(v.pipe(v.string(), v.maxLength(150))),
  classroom: v.optional(v.pipe(v.string(), v.maxLength(100))),
  workloadHours: v.pipe(v.number(), v.integer(), v.minValue(1)),
  absences: v.optional(v.pipe(v.number(), v.integer(), v.minValue(0))),
  gradingSystem: v.optional(v.pipe(v.string(), v.minLength(1), v.maxLength(50))),
  userId: v.pipe(v.string(), v.minLength(1)),
});
export type CreateDisciplineInput = v.InferOutput<typeof createDisciplineSchema>;

export const updateDisciplineSchema = v.partial(
  v.omit(createDisciplineSchema, ['userId'])
);
export type UpdateDisciplineInput = v.InferOutput<typeof updateDisciplineSchema>;

export const scheduleSummarySchema = v.object({
  id: v.string(),
  dayOfWeek: v.number(),
  startTime: v.string(),
  endTime: v.string(),
  disciplineId: v.string(),
});

export const materialSummarySchema = v.object({
  id: v.string(),
  title: v.string(),
  type: v.string(),
  url: v.string(),
  fileSizeMb: v.nullish(v.number()),
  disciplineId: v.nullish(v.string()),
  createdAt: v.string(),
});

export const disciplineSchema = v.object({
  id: v.string(),
  name: v.string(),
  professor: v.nullish(v.string()),
  classroom: v.nullish(v.string()),
  workloadHours: v.number(),
  absences: v.number(),
  gradingSystem: v.string(),
  userId: v.string(),
  schedules: v.optional(v.array(scheduleSummarySchema)),
  materials: v.optional(v.array(materialSummarySchema)),
  createdAt: v.string(),
  updatedAt: v.string(),
});
export type Discipline = v.InferOutput<typeof disciplineSchema>;
