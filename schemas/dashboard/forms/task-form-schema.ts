import { requiredString } from "@/components/dashboard/new-record/form-helpers";
import * as v from "valibot";

export const TASK_PRIORITIES = ["high", "medium", "low"] as const;
export type TaskPriority = (typeof TASK_PRIORITIES)[number];

export const TaskFormSchema = v.object({
  title: v.pipe(requiredString("Informe o nome da tarefa"), v.maxLength(200, "Use no máximo 200 caracteres.")),
  disciplineId: requiredString("Selecione a disciplina"),
  dueDate: requiredString("Selecione a data de vencimento"),
  priority: v.picklist(TASK_PRIORITIES, "Selecione a dificuldade"),
});

export type TaskFormValues = v.InferOutput<typeof TaskFormSchema>;