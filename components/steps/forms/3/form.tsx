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
      className="grid w-full grid-cols-[1fr_1fr_auto] grid-rows-[auto_auto_auto] items-center gap-x-5 gap-y-1.5"
    >
      <FormischField of={form} path={["name"]}>
        {(field) => (
          <Field
            data-invalid={field.errors !== null}
            className="col-start-1 row-start-1 row-span-3 grid grid-rows-subgrid gap-1.5"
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
            className="col-start-2 row-start-1 row-span-3 grid grid-rows-subgrid gap-1.5"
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
        className="col-start-3 row-start-2 size-10 self-center rounded-full"
      >
        <IconCirclePlus className="size-5" />
      </Button>
    </Form>
  );
}