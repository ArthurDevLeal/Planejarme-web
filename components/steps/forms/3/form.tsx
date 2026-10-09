"use client";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Form, Field as FormischField, reset as resetForm, SubmitHandler, useForm } from "@formisch/react";
import { IconCirclePlus } from "@tabler/icons-react";
import { ShortcutFormSchema } from "./schema";

interface ShortcutFormProps {
  onAdd: (shortcut: { name: string; link: string }) => void;
}

export function ShortcutForm({ onAdd }: ShortcutFormProps) {
  const form = useForm({ schema: ShortcutFormSchema });

  const handleSubmit: SubmitHandler<typeof ShortcutFormSchema> = (values) => {
    onAdd(values);
    resetForm(form);
  };

  return (
    <Form
      of={form}
      onSubmit={handleSubmit}
      className="grid w-full grid-cols-1 items-center gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:grid-rows-[auto_auto_auto] sm:gap-x-5 sm:gap-y-1.5"
    >
      <FormischField of={form} path={["name"]}>
        {(field) => (
          <Field
            data-invalid={field.errors !== null}
            className="grid gap-1.5 sm:col-start-1 sm:row-start-1 sm:row-span-3 sm:grid-rows-subgrid"
          >
            <FieldLabel htmlFor="shortcut-name" className="text-xs font-medium">
              Digite o nome do atalho
            </FieldLabel>
            <Input
              {...field.props}
              id="shortcut-name"
              value={field.input ?? ""}
              aria-invalid={field.errors !== null}
              placeholder="Digite o nome aqui..."
              className="h-10 rounded-2xl border-none px-4 text-xs"
            />
            {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
          </Field>
        )}
      </FormischField>

      <FormischField of={form} path={["link"]}>
        {(field) => (
          <Field
            data-invalid={field.errors !== null}
            className="grid gap-1.5 sm:col-start-2 sm:row-start-1 sm:row-span-3 sm:grid-rows-subgrid"
          >
            <FieldLabel htmlFor="shortcut-link" className="text-xs font-medium">
              Digite o link
            </FieldLabel>
            <Input
              {...field.props}
              id="shortcut-link"
              type="url"
              value={field.input ?? ""}
              aria-invalid={field.errors !== null}
              placeholder="Digite o link aqui..."
              className="h-10 rounded-2xl border-none px-4 text-xs"
            />
            {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
          </Field>
        )}
      </FormischField>

      <Button
        type="submit"
        size="icon-lg"
        aria-label="Adicionar atalho"
        className="sm:col-start-3 sm:row-start-2 size-11 self-center rounded-full"
      >
        <IconCirclePlus className="size-5" />
      </Button>
    </Form>
  );
}