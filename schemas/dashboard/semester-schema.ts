import * as v from "valibot";

export const semesterItemSchema = v.object({
  id: v.string(),
  name: v.string(),
  isCurrent: v.boolean(),
  startDate: v.nullable(v.string()),
  endDate: v.nullable(v.string()),
});

export type SemesterItem = v.InferOutput<typeof semesterItemSchema>;

export const createSemesterSchema = v.object({
  name: v.pipe(v.string(), v.minLength(1, "O nome do semestre é obrigatório.")),
  startDate: v.optional(v.nullable(v.string())),
  endDate: v.optional(v.nullable(v.string())),
  isCurrent: v.optional(v.boolean()),
});

export type CreateSemesterInput = v.InferOutput<typeof createSemesterSchema>;

export const updateSemesterSchema = v.partial(createSemesterSchema);
export type UpdateSemesterInput = v.InferOutput<typeof updateSemesterSchema>;
