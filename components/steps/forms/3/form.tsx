"use client";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { focus, Form, Field as FormischField, reset as resetForm, SubmitHandler, useForm } from "@formisch/react";
import { IconPlus } from "@tabler/icons-react";
import { ShortcutFormSchema } from "./schema";

interface ShortcutFormProps {
  onAdd: (shortcut: { name: string; link: string }) => void;
}

export function ShortcutForm({ onAdd }: ShortcutFormProps) {
  const form = useForm({ schema: ShortcutFormSchema });

  const handleSubmit: SubmitHandler<typeof ShortcutFormSchema> = (values) => {
    onAdd(values);
    resetForm(form);
    focus(form, { path: ["name"] });
  };

  return (
    <Form of={form} onSubmit={handleSubmit} className="flex w-full min-w-0 flex-col items-stretch gap-3 sm:flex-row sm:items-start">
      <FormischField of={form} path={["name"]}>
        {(field) => (
          <Field data-invalid={field.errors !== null} className="flex flex-1 flex-col gap-1.5">
            <FieldLabel htmlFor="shortcut-name" className="text-sm font-medium">
              Nome do atalho
            </FieldLabel>
            <Input
              {...field.props}
              id="shortcut-name"
              value={field.input ?? ""}
              aria-invalid={field.errors !== null}
              placeholder="Ex: Moodle"
            />
            {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
          </Field>
        )}
      </FormischField>

      <FormischField of={form} path={["link"]}>
        {(field) => (
          <Field data-invalid={field.errors !== null} className="flex flex-[1.4] flex-col gap-1.5">
            <FieldLabel htmlFor="shortcut-link" className="text-sm font-medium">
              Link
            </FieldLabel>
            <Input
              {...field.props}
              id="shortcut-link"
              type="url"
              value={field.input ?? ""}
              aria-invalid={field.errors !== null}
              placeholder="https://..."
            />
            {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
          </Field>
        )}
      </FormischField>

      <Button type="submit" aria-label="Adicionar atalho" className="size-12 self-end rounded-full sm:mt-6.5 sm:self-start">
        <IconPlus className="size-5" />
      </Button>
    </Form>
  );
}
