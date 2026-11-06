import { serializedDateSchema } from "./shared-schema";
import { dateStringSchema } from "./shared-schema";
import * as v from "valibot";

export const createTaskSchema = v.object({
  title: v.pipe(v.string(), v.minLength(1), v.maxLength(200)),
  dueDate: dateStringSchema,
  priority: v.optional(v.pipe(v.string(), v.minLength(1), v.maxLength(30))),
  status: v.optional(v.pipe(v.string(), v.minLength(1), v.maxLength(30))),
  userId: v.pipe(v.string(), v.minLength(1)),
  disciplineId: v.optional(v.pipe(v.string(), v.minLength(1))),
});
export type CreateTaskInput = v.InferOutput<typeof createTaskSchema>;

/** Documento do editor (Tiptap). A API só traz no detalhe da tarefa, não nas listas. */
export const taskDescriptionSchema = v.looseObject({ type: v.literal("doc") });
export type TaskDescription = v.InferOutput<typeof taskDescriptionSchema>;

export const updateTaskSchema = v.partial(
  v.object({
    ...v.omit(createTaskSchema, ["userId"]).entries,
    description: v.nullable(taskDescriptionSchema),
  }),
);
export type UpdateTaskInput = v.InferOutput<typeof updateTaskSchema>;

export const taskDisciplineSchema = v.object({
  id: v.string(),
  name: v.string(),
});
export const taskSchema = v.object({
  id: v.string(),
  title: v.string(),
  description: v.optional(v.nullable(taskDescriptionSchema)),
  dueDate: serializedDateSchema,
  priority: v.string(),
  status: v.string(),
  completedAt: v.nullable(serializedDateSchema),
  userId: v.string(),
  disciplineId: v.nullable(v.string()),
  discipline: v.optional(v.nullable(taskDisciplineSchema)),
  _count: v.optional(v.object({ materials: v.number() })),
  createdAt: serializedDateSchema,
  updatedAt: serializedDateSchema,
});
export type Task = v.InferOutput<typeof taskSchema>;
