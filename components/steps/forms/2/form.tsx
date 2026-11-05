"use client";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { focus, Form, Field as FormischField, reset as resetForm, SubmitHandler, useForm } from "@formisch/react";
import { IconPlus } from "@tabler/icons-react";
import { DisciplineFormSchema } from "./schema";

interface DisciplineFormProps {
  onAdd: (discipline: { name: string; hours: string }) => void;
}

export function DisciplineForm({ onAdd }: DisciplineFormProps) {
  const form = useForm({ schema: DisciplineFormSchema });

  const handleSubmit: SubmitHandler<typeof DisciplineFormSchema> = (values) => {
    onAdd(values);
    resetForm(form);
    focus(form, { path: ["name"] });
  };

  return (
    <Form of={form} onSubmit={handleSubmit} className="flex w-full min-w-0 flex-col items-stretch gap-3 sm:flex-row sm:items-start">
      <FormischField of={form} path={["name"]}>
        {(field) => (
          <Field data-invalid={field.errors !== null} className="flex flex-[2] flex-col gap-1.5">
            <FieldLabel htmlFor="discipline-name" className="text-sm font-medium">
              Nome da disciplina
            </FieldLabel>
            <Input
              {...field.props}
              id="discipline-name"
              value={field.input ?? ""}
              aria-invalid={field.errors !== null}
              placeholder="Ex: Cálculo I"
            />
            {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
          </Field>
        )}
      </FormischField>

      <FormischField of={form} path={["hours"]}>
        {(field) => (
          <Field data-invalid={field.errors !== null} className="flex flex-1 flex-col gap-1.5">
            <FieldLabel htmlFor="discipline-hours" className="text-sm font-medium">
              Carga horária
            </FieldLabel>
            <Input
              {...field.props}
              id="discipline-hours"
              value={field.input ?? ""}
              aria-invalid={field.errors !== null}
              placeholder="Ex: 60h"
            />
            {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
          </Field>
        )}
      </FormischField>

      <Button type="submit" aria-label="Adicionar disciplina" className="size-12 self-end rounded-full sm:mt-6.5 sm:self-start">
        <IconPlus className="size-5" />
      </Button>
    </Form>
  );
}
