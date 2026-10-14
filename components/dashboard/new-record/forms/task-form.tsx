"use client";

import { useRecordIntegration } from "../integration";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { TaskFormSchema } from "@/schemas/dashboard/forms/task-form-schema";
import type { CreateTaskInput } from "@/schemas/dashboard/task-schema";
import { Form, Field as FormischField, SubmitHandler, useForm } from "@formisch/react";
import { pillClass } from "../config";
import { DateInput, DifficultyPicker, SubjectSelect } from "../controls";
import { NewRecordField } from "../field";
import { NewRecordShell } from "../shell";
import type { DisciplineOption } from "../types";

export function TaskForm({
  disciplines,
  onClose,
  onBack,
}: {
  disciplines: DisciplineOption[];
  onClose: () => void;
  onBack?: () => void;
}) {
  const integration = useRecordIntegration();
  const form = useForm({ schema: TaskFormSchema, initialInput: { priority: "low" } });

  const handleSubmit: SubmitHandler<typeof TaskFormSchema> = async (values) => {
    if (integration) {
      await integration.createTask(values);
      return;
    }
    const payload: Omit<CreateTaskInput, "userId"> = values;
    console.info("create task", payload); // TODO: chamar a API (adicionar userId)
    toast.add({ title: "Tarefa criada!", description: "Sua tarefa foi adicionada." });
    onClose();
  };

  return (
    <Form of={form} onSubmit={handleSubmit} className="flex flex-col gap-2">
      <fieldset disabled={Boolean(integration?.isSaving)} className="contents">
      <NewRecordShell id="task" onBack={onBack}>
        <FormischField of={form} path={["title"]}>
          {(field) => (
            <NewRecordField label="Nome da tarefa" htmlFor="task-title" errors={field.errors}>
              <Input
                {...field.props}
                id="task-title"
                value={field.input ?? ""}
                aria-invalid={field.errors !== null}
                placeholder="Digite a sua tarefa aqui..."
                className={pillClass}
              />
            </NewRecordField>
          )}
        </FormischField>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <FormischField of={form} path={["disciplineId"]}>
            {(field) => (
              <NewRecordField label="Disciplina" htmlFor="task-discipline" errors={field.errors}>
                <SubjectSelect
                  id="task-discipline"
                  value={field.input}
                  onChange={field.onChange}
                  disciplines={disciplines}
                />
              </NewRecordField>
            )}
          </FormischField>

          <FormischField of={form} path={["dueDate"]}>
            {(field) => (
              <NewRecordField label="Data de vencimento" htmlFor="task-due-date" errors={field.errors}>
                <DateInput
                  {...field.props}
                  id="task-due-date"
                  value={field.input ?? ""}
                  onInput={(event) => field.onChange(event.currentTarget.value)}
                  aria-invalid={field.errors !== null}
                />
              </NewRecordField>
            )}
          </FormischField>
        </div>

        <FormischField of={form} path={["priority"]}>
          {(field) => (
            <NewRecordField label="Selecione a dificuldade" errors={field.errors}>
              <DifficultyPicker value={field.input} onChange={field.onChange} />
            </NewRecordField>
          )}
        </FormischField>
      </NewRecordShell>
      </fieldset>
    </Form>
  );
}
