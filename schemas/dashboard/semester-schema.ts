import * as v from "valibot";

const semesterDate = v.pipe(
  v.string(),
  v.minLength(1, "Informe a data."),
  v.regex(/^\d{4}-\d{2}-\d{2}$/, "Informe uma data válida."),
);

export const semesterItemSchema = v.object({
  id: v.string(),
  name: v.string(),
  isCurrent: v.boolean(),
  startDate: v.nullable(v.string()),
  endDate: v.nullable(v.string()),
});

export type SemesterItem = v.InferOutput<typeof semesterItemSchema>;

/** Campos do formulário de criação, com validação de período. */
export const createSemesterSchema = v.pipe(
  v.object({
    name: v.pipe(v.string(), v.minLength(1, "O nome do semestre é obrigatório.")),
    startDate: semesterDate,
    endDate: semesterDate,
    isCurrent: v.optional(v.boolean()),
  }),
  v.forward(
    v.check(
      (data) => data.startDate <= data.endDate,
      "A data de término não pode ser anterior à data de início.",
    ),
    ["endDate"],
  ),
);

/** Payload aceito pelo backend, que também exige o `userId` da sessão. */
export const createSemesterRequestSchema = v.object({
  name: v.pipe(v.string(), v.minLength(1), v.maxLength(50)),
  startDate: semesterDate,
  endDate: semesterDate,
  isCurrent: v.optional(v.boolean()),
  userId: v.pipe(v.string(), v.minLength(1)),
});

export type CreateSemesterInput = v.InferOutput<typeof createSemesterSchema>;

export const updateSemesterSchema = v.partial(
  v.object({
    name: v.pipe(v.string(), v.minLength(1)),
    startDate: semesterDate,
    endDate: semesterDate,
    isCurrent: v.boolean(),
  }),
);
export type UpdateSemesterInput = v.InferOutput<typeof updateSemesterSchema>;

export const copyDisciplinesSchema = v.object({
  targetSemesterId: v.pipe(v.string(), v.minLength(1)),
  disciplineIds: v.optional(v.pipe(v.array(v.string()), v.minLength(1))),
  copySchedules: v.optional(v.boolean()),
});

export type CopyDisciplinesInput = v.InferOutput<typeof copyDisciplinesSchema>;
