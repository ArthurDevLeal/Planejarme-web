"use client";

import { useRecordIntegration } from "../integration";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import type { CreateEvaluationInput } from "@/schemas/dashboard/evaluation-schema";
import { EvaluationFormSchema } from "@/schemas/dashboard/forms/evaluation-form-schema";
import { Form, Field as FormischField, SubmitHandler, useForm } from "@formisch/react";
import { pillClass } from "../config";
import { SubjectSelect } from "../controls";
import { NewRecordField } from "../field";
import { NewRecordShell } from "../shell";
import type { DisciplineOption } from "../types";

export function EvaluationForm({
  disciplines,
  onClose,
  onBack,
}: {
  disciplines: DisciplineOption[];
  onClose: () => void;
  onBack?: () => void;
}) {
  const integration = useRecordIntegration();
  const form = useForm({ schema: EvaluationFormSchema });

  const handleSubmit: SubmitHandler<typeof EvaluationFormSchema> = async (values) => {
    if (integration) {
      await integration.createEvaluation(values);
      return;
    }
    const payload: CreateEvaluationInput = { ...values, date: new Date().toISOString() };
    console.info("create evaluation", payload); // TODO: chamar a API
    toast.add({ title: "Nota lançada!", description: "Sua nota foi registrada." });
    onClose();
  };

  return (
    <Form of={form} onSubmit={handleSubmit} className="flex flex-col gap-2">
      <fieldset disabled={Boolean(integration?.isSaving)} className="contents">
      <NewRecordShell id="evaluation" onBack={onBack}>
        <FormischField of={form} path={["title"]}>
          {(field) => (
            <NewRecordField label="Nome da avaliação" htmlFor="evaluation-title" errors={field.errors}>
              <Input
                {...field.props}
                id="evaluation-title"
                value={field.input ?? ""}
                aria-invalid={field.errors !== null}
                placeholder="Digite o nome da avaliação aqui..."
                className={pillClass}
              />
            </NewRecordField>
          )}
        </FormischField>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <FormischField of={form} path={["disciplineId"]}>
            {(field) => (
              <NewRecordField label="Disciplina" htmlFor="evaluation-discipline" errors={field.errors}>
                <SubjectSelect
                  id="evaluation-discipline"
                  value={field.input}
                  onChange={field.onChange}
                  disciplines={disciplines}
                />
              </NewRecordField>
            )}
          </FormischField>

          <FormischField of={form} path={["score"]}>
            {(field) => (
              <NewRecordField label="Nota obtida" htmlFor="evaluation-score" errors={field.errors}>
                <Input
                  {...field.props}
                  id="evaluation-score"
                  inputMode="decimal"
                  value={field.input ?? ""}
                  aria-invalid={field.errors !== null}
                  placeholder="Digite sua nota aqui..."
                  className={pillClass}
                />
              </NewRecordField>
            )}
          </FormischField>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <FormischField of={form} path={["weight"]}>
            {(field) => (
              <NewRecordField label="Peso da nota" htmlFor="evaluation-weight" errors={field.errors}>
                <Input
                  {...field.props}
                  id="evaluation-weight"
                  inputMode="decimal"
                  value={field.input ?? ""}
                  aria-invalid={field.errors !== null}
                  placeholder="Digite o peso aqui..."
                  className={pillClass}
                />
              </NewRecordField>
            )}
          </FormischField>
        </div>
      </NewRecordShell>
      </fieldset>
    </Form>
  );
}
