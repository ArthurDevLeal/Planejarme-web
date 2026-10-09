"use client";

import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { MaterialFormSchema } from "@/schemas/dashboard/forms/material-form-schema";
import type { CreateMaterialInput } from "@/schemas/dashboard/material-schema";
import { Form, Field as FormischField, SubmitHandler, useForm } from "@formisch/react";
import { pillClass } from "../config";
import { FileInput, SubjectSelect } from "../controls";
import { NewRecordField } from "../field";
import { NewRecordShell } from "../shell";
import type { DisciplineOption } from "../types";

export function MaterialForm({
  disciplines,
  onClose,
  onBack,
}: {
  disciplines: DisciplineOption[];
  onClose: () => void;
  onBack?: () => void;
}) {
  const form = useForm({ schema: MaterialFormSchema });

  const handleSubmit: SubmitHandler<typeof MaterialFormSchema> = ({ link, file, ...material }) => {
    const payload: Omit<CreateMaterialInput, "url"> = {
      ...material,
      type: file ? (file.name.split(".").pop() ?? "file") : "link",
    };
    console.info("create material", payload, link, file);
    toast.add({ title: "Material adicionado!", description: "O material foi salvo na disciplina." });
    onClose();
  };

  return (
    <Form of={form} onSubmit={handleSubmit} className="flex flex-col gap-2">
      <NewRecordShell id="material" onBack={onBack}>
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
              />
            </NewRecordField>
          )}
        </FormischField>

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
      </NewRecordShell>
    </Form>
  );
}
