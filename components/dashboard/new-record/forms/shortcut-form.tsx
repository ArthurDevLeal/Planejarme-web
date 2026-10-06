"use client";

import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { ShortcutFormSchema } from "@/schemas/dashboard/forms/shortcut-form-schema";
import { Form, Field as FormischField, SubmitHandler, useForm } from "@formisch/react";
import { pillClass } from "../config";
import { NewRecordField } from "../field";
import { NewRecordShell } from "../shell";

export function ShortcutForm({ onClose, onBack }: { onClose: () => void; onBack?: () => void }) {
  const form = useForm({ schema: ShortcutFormSchema });

  const handleSubmit: SubmitHandler<typeof ShortcutFormSchema> = (values) => {
    console.info("create shortcut", values);
    toast.add({ title: "Atalho adicionado!", description: "Seu atalho foi salvo." });
    onClose();
  };

  return (
    <Form of={form} onSubmit={handleSubmit} className="flex flex-col gap-2">
      <NewRecordShell id="shortcut" onBack={onBack}>
        <FormischField of={form} path={["name"]}>
          {(field) => (
            <NewRecordField label="Nome do atalho" htmlFor="shortcut-name" errors={field.errors}>
              <Input
                {...field.props}
                id="shortcut-name"
                value={field.input ?? ""}
                aria-invalid={field.errors !== null}
                placeholder="Digite o nome do atalho aqui..."
                className={pillClass}
              />
            </NewRecordField>
          )}
        </FormischField>

        <FormischField of={form} path={["link"]}>
          {(field) => (
            <NewRecordField label="Link do atalho" htmlFor="shortcut-link" errors={field.errors}>
              <Input
                {...field.props}
                id="shortcut-link"
                type="url"
                value={field.input ?? ""}
                aria-invalid={field.errors !== null}
                placeholder="Cole o link aqui..."
                className={pillClass}
              />
            </NewRecordField>
          )}
        </FormischField>
      </NewRecordShell>
    </Form>
  );
}
