"use client";

import { toast } from "@/components/ui/toast";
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
    if (integration?.createAbsence) {
      const success = await integration.createAbsence(values);
      if (success) onClose();
      return;
    }
    console.info("register absence", values);
    toast.add({ title: "Falta registrada!", description: "A frequência da disciplina foi atualizada." });
    onClose();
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
                {...field.props}
                id="absence-date"
                value={field.input ?? ""}
                aria-invalid={field.errors !== null}
              />
            </NewRecordField>
          )}
        </FormischField>
      </NewRecordShell>
    </Form>
  );
}
