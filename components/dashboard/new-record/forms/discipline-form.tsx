"use client";

import { useRecordIntegration } from "../integration";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import type { CreateDisciplineInput } from "@/schemas/dashboard/discipline-schema";
import { DisciplineFormSchema } from "@/schemas/dashboard/forms/discipline-form-schema";
import { Form, Field as FormischField, SubmitHandler, useForm } from "@formisch/react";
import { pillClass } from "../config";
import { WeekdayPicker } from "../controls";
import { NewRecordField } from "../field";
import { NewRecordShell } from "../shell";

export function DisciplineForm({ onClose, onBack }: { onClose: () => void; onBack?: () => void }) {
  const integration = useRecordIntegration();
  const form = useForm({ schema: DisciplineFormSchema, initialInput: { days: [] } });

  const handleSubmit: SubmitHandler<typeof DisciplineFormSchema> = async (values) => {
    if (integration) {
      await integration.createDiscipline(values);
      return;
    }
    const { days, ...discipline } = values;
    const payload: Omit<CreateDisciplineInput, "userId"> = discipline;
    // TODO: chamar a API (adicionar userId). `days` vira schedules (dayOfWeek), mas o design não tem horário.
    console.info("create discipline", payload, days);
    toast.add({ title: "Disciplina adicionada!", description: "Ela já aparece na sua grade." });
    onClose();
  };

  return (
    <Form of={form} onSubmit={handleSubmit} className="flex flex-col gap-2">
      <fieldset disabled={Boolean(integration?.isSaving)} className="contents">
      <NewRecordShell id="discipline" onBack={onBack}>
        <FormischField of={form} path={["name"]}>
          {(field) => (
            <NewRecordField label="Nome da disciplina" htmlFor="discipline-name" errors={field.errors}>
              <Input
                {...field.props}
                id="discipline-name"
                value={field.input ?? ""}
                aria-invalid={field.errors !== null}
                placeholder="Digite o nome da disciplina aqui..."
                className={pillClass}
              />
            </NewRecordField>
          )}
        </FormischField>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <FormischField of={form} path={["workloadHours"]}>
            {(field) => (
              <NewRecordField label="Carga horária total" htmlFor="discipline-workload" errors={field.errors}>
                <Input
                  {...field.props}
                  id="discipline-workload"
                  inputMode="numeric"
                  value={field.input ?? ""}
                  aria-invalid={field.errors !== null}
                  placeholder="Digite as horas aqui..."
                  className={pillClass}
                />
              </NewRecordField>
            )}
          </FormischField>
        </div>

        <FormischField of={form} path={["days"]}>
          {(field) => (
            <NewRecordField label="Selecionar os dias" errors={field.errors}>
              <WeekdayPicker value={field.input} onChange={field.onChange} />
            </NewRecordField>
          )}
        </FormischField>
      </NewRecordShell>
      </fieldset>
    </Form>
  );
}
