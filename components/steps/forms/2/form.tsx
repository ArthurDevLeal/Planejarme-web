"use client";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Form, Field as FormischField, reset as resetForm, SubmitHandler, useForm } from "@formisch/react";
import { IconCirclePlus } from "@tabler/icons-react";
import { DisciplineFormSchema } from "./schema";

interface DisciplineFormProps {
  onAdd: (discipline: { name: string; hours: string }) => void;
}

export function DisciplineForm({ onAdd }: DisciplineFormProps) {
  const form = useForm({ schema: DisciplineFormSchema });

  const handleSubmit: SubmitHandler<typeof DisciplineFormSchema> = (values) => {
    onAdd(values);
    resetForm(form);
  };

  return (
    <Form of={form} onSubmit={handleSubmit} className="flex w-full min-w-0 flex-col items-stretch gap-3 sm:flex-row sm:items-end sm:gap-5">
      <FormischField of={form} path={["name"]}>
        {(field) => (
          <Field data-invalid={field.errors !== null} className="flex flex-1 flex-col gap-1.5">
            <FieldLabel htmlFor="discipline-name" className="text-xs font-medium">
              Nome da disciplina
            </FieldLabel>
            <Input
              {...field.props}
              id="discipline-name"
              value={field.input ?? ""}
              aria-invalid={field.errors !== null}
              placeholder="Digite o nome aqui..."
              className="h-10 rounded-2xl border-none px-4 text-xs"
            />
            {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
          </Field>
        )}
      </FormischField>

      <FormischField of={form} path={["hours"]}>
        {(field) => (
          <Field data-invalid={field.errors !== null} className="flex flex-1 flex-col gap-1.5">
            <FieldLabel htmlFor="discipline-hours" className="text-xs font-medium">
              Carga horária
            </FieldLabel>
            <Input
              {...field.props}
              id="discipline-hours"
              value={field.input ?? ""}
              aria-invalid={field.errors !== null}
              placeholder="Ex: 60hrs"
              className="h-10 rounded-2xl border-none px-4 text-xs"
            />
            {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
          </Field>
        )}
      </FormischField>

      <Button type="submit" size="icon-lg" aria-label="Adicionar disciplina" className="size-10 rounded-full">
        <IconCirclePlus className="size-5" />
      </Button>
    </Form>
  );
}
