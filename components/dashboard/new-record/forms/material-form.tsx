"use client";

import { useState } from "react";
import { useSWRConfig } from "swr";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { upgradeAction } from "@/lib/api-errors";
import { MaterialFormSchema } from "@/schemas/dashboard/forms/material-form-schema";
import { Form, Field as FormischField, SubmitHandler, useForm } from "@formisch/react";
import { pillClass } from "../config";
import { FileInput, SubjectSelect } from "../controls";
import { NewRecordField, NewRecordSection } from "../field";
import { NewRecordShell } from "../shell";
import type { DisciplineOption } from "../types";
import { materialsApi } from "@/api/resources";
import { invalidateResource } from "@/api/invalidate";

export function MaterialForm({
  disciplines,
  onClose,
  onBack,
}: {
  disciplines: DisciplineOption[];
  onClose: () => void;
  onBack?: () => void;
}) {
  const form = useForm({ schema: MaterialFormSchema, initialInput: { disciplineId: disciplines.length === 1 ? disciplines[0].id : undefined } });
  const { mutate } = useSWRConfig();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit: SubmitHandler<typeof MaterialFormSchema> = async ({ link, file, ...material }) => {
    setIsSubmitting(true);
    try {
      if (file) {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("title", material.title);
        formData.append("disciplineId", material.disciplineId);
        await materialsApi.upload(formData);
      } else if (link) {
        await materialsApi.create({
          title: material.title,
          disciplineId: material.disciplineId,
          url: link,
          type: "LINK",
        });
      }
      await invalidateResource("materials", mutate);
      toast.add({
        title: "Material adicionado!",
        description: "O material foi salvo na disciplina.",
      });
      onClose();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Não foi possível salvar o material.";
      toast.add({
        title: "Erro ao adicionar material",
        description: message,
        type: "error",
        ...upgradeAction(err, "storage"),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Form of={form} onSubmit={handleSubmit} className="flex flex-col gap-2">
      <NewRecordShell id="material" onBack={onBack}>
        <NewRecordSection title="Material">
        <FormischField of={form} path={["title"]}>
          {(field) => (
            <NewRecordField label="Título do material" htmlFor="material-title" errors={field.errors}>
              <Input
                {...field.props}
                id="material-title"
                value={field.input ?? ""}
                aria-invalid={field.errors !== null}
                placeholder="Digite o título do material aqui..."
                className={pillClass}
                disabled={isSubmitting}
              />
            </NewRecordField>
          )}
        </FormischField>

        <FormischField of={form} path={["link"]}>
          {(field) => (
            <NewRecordField label="Link do material" htmlFor="material-link" errors={field.errors}>
              <Input
                {...field.props}
                id="material-link"
                value={field.input ?? ""}
                aria-invalid={field.errors !== null}
                placeholder="Digite o link do material aqui..."
                className={pillClass}
                disabled={isSubmitting}
              />
            </NewRecordField>
          )}
        </FormischField>

        </NewRecordSection>

        <NewRecordSection title="Disciplina e arquivo">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <FormischField of={form} path={["disciplineId"]}>
            {(field) => (
              <NewRecordField label="Disciplina" htmlFor="material-discipline" errors={field.errors}>
                <SubjectSelect
                  id="material-discipline"
                  value={field.input}
                  onChange={field.onChange}
                  disciplines={disciplines}
                />
              </NewRecordField>
            )}
          </FormischField>

          <FormischField of={form} path={["file"]}>
            {(field) => (
              <NewRecordField label="Arquivo" htmlFor="material-file" errors={field.errors}>
                <FileInput id="material-file" value={field.input} onChange={field.onChange} />
              </NewRecordField>
            )}
          </FormischField>
        </div>
      </NewRecordSection>
      </NewRecordShell>
    </Form>
  );
}
