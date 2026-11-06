"use client";

import { AbsenceFormSchema } from "@/schemas/dashboard/forms/absence-form-schema";
import { Form, Field as FormischField, SubmitHandler, useForm } from "@formisch/react";
import { DateInput, SubjectSelect } from "../controls";
import { NewRecordField } from "../field";
import { NewRecordShell } from "../shell";
import { useRecordIntegration } from "../integration";
import type { DisciplineOption } from "../types";

export function AbsenceForm({
  disciplines,
  onClose,
  onBack,
}: {
  disciplines: DisciplineOption[];
  onClose: () => void;
  onBack?: () => void;
}) {
  const form = useForm({ schema: AbsenceFormSchema });
  const integration = useRecordIntegration();

  const handleSubmit: SubmitHandler<typeof AbsenceFormSchema> = async (values) => {
    // Estes formulários só abrem dentro de um RecordIntegrationContext; sem ele é erro de quem montou a tela.
    if (!integration?.createAbsence) throw new Error("AbsenceForm precisa de createAbsence no RecordIntegrationContext");
    const success = await integration.createAbsence(values);
    if (success) onClose();
  };

  return (
    <Form of={form} onSubmit={handleSubmit} className="flex flex-col gap-2">
      <NewRecordShell id="absence" onBack={onBack}>
        <FormischField of={form} path={["disciplineId"]}>
          {(field) => (
            <NewRecordField label="Disciplina" htmlFor="absence-discipline" errors={field.errors}>
              <SubjectSelect
                id="absence-discipline"
                value={field.input}
                onChange={field.onChange}
                disciplines={disciplines}
              />
            </NewRecordField>
          )}
        </FormischField>

        <FormischField of={form} path={["date"]}>
          {(field) => (
            <NewRecordField label="Data da falta" htmlFor="absence-date" errors={field.errors}>
              <DateInput
                id="absence-date"
                value={field.input ?? ""}
                onValueChange={(value) => field.onChange(value)}
                onBlur={field.props.onBlur}
                aria-invalid={field.errors !== null}
              />
            </NewRecordField>
          )}
        </FormischField>
      </NewRecordShell>
    </Form>
  );
}
