"use client";

import { useState } from "react";
import { useSWRConfig } from "swr";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { ShortcutFormSchema } from "@/schemas/dashboard/forms/shortcut-form-schema";
import { Form, Field as FormischField, SubmitHandler, useForm } from "@formisch/react";
import { pillClass } from "../config";
import { SubjectSelect } from "../controls";
import { NewRecordField, NewRecordSection } from "../field";
import { NewRecordShell } from "../shell";
import type { DisciplineOption } from "../types";
import { materialsApi } from "@/api/resources";
import { invalidateResource } from "@/api/invalidate";

export function ShortcutForm({
  disciplines = [],
  onClose,
  onBack,
}: {
  disciplines?: DisciplineOption[];
  onClose: () => void;
  onBack?: () => void;
}) {
  const form = useForm({ schema: ShortcutFormSchema });
  const { mutate } = useSWRConfig();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit: SubmitHandler<typeof ShortcutFormSchema> = async (values) => {
    setIsSubmitting(true);
    try {
      let formattedUrl = values.link.trim();
      if (!/^https?:\/\//i.test(formattedUrl)) {
        formattedUrl = `https://${formattedUrl}`;
      }

      const rawDiscipline = values.disciplineId?.trim();
      const disciplineId =
        rawDiscipline && rawDiscipline !== "general" && rawDiscipline !== "all"
          ? rawDiscipline
          : null;

      await materialsApi.create({
        title: values.name.trim(),
        url: formattedUrl,
        type: "SHORTCUT",
        disciplineId,
      });

      await invalidateResource("materials", mutate);
      toast.add({
        title: "Atalho adicionado!",
        description: "Seu atalho foi salvo.",
      });
      onClose();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Não foi possível salvar o atalho.";
      toast.add({
        title: "Erro ao adicionar atalho",
        description: message,
        type: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Form of={form} onSubmit={handleSubmit} className="flex flex-col gap-2">
      <NewRecordShell id="shortcut" onBack={onBack} isSubmitting={isSubmitting}>
        <NewRecordSection title="Atalho">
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
                disabled={isSubmitting}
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
                value={field.input ?? ""}
                aria-invalid={field.errors !== null}
                placeholder="Cole o link aqui (ex: https://...)"
                className={pillClass}
                disabled={isSubmitting}
              />
            </NewRecordField>
          )}
        </FormischField>

        <FormischField of={form} path={["disciplineId"]}>
          {(field) => (
            <NewRecordField label="Disciplina" htmlFor="shortcut-discipline" errors={field.errors}>
              <SubjectSelect
                id="shortcut-discipline"
                value={field.input ?? "general"}
                onChange={field.onChange}
                disciplines={disciplines}
                allowGeneral={true}
              />
            </NewRecordField>
          )}
        </FormischField>
      </NewRecordSection>
      </NewRecordShell>
    </Form>
  );
}
