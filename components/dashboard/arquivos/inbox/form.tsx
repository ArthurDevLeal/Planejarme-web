"use client";

import { useState, useId } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/components/ui/toast";
import {
  InboxClassifyFormSchema,
  type InboxClassifyFormValues,
} from "@/schemas/dashboard/inbox-schema";
import { Form, Field as FormischField, SubmitHandler, useForm } from "@formisch/react";
import { IconDeviceFloppy, IconTrashFilled } from "@tabler/icons-react";

const modules = [
  { value: "material", label: "Material" },
  { value: "shortcut", label: "Atalho" },
  { value: "task", label: "Tarefa" },
] as const;

interface Discipline {
  value: string;
  label: string;
}

interface InboxClassifyFormProps {
  disciplines: Discipline[];
  onDiscard?: () => void | Promise<void | boolean>;
  onSubmit?: (values: InboxClassifyFormValues) => void | Promise<void | boolean>;
  isSubmitting?: boolean;
  isDiscarding?: boolean;
}

export function InboxClassifyForm({
  disciplines,
  onDiscard,
  onSubmit,
  isSubmitting: isSubmittingProp,
  isDiscarding: isDiscardingProp,
}: InboxClassifyFormProps) {
  const disciplineId = useId();
  const form = useForm({ schema: InboxClassifyFormSchema });
  const [internalSubmitting, setInternalSubmitting] = useState(false);
  const [internalDiscarding, setInternalDiscarding] = useState(false);

  const isSubmitting = isSubmittingProp ?? internalSubmitting;
  const isDiscarding = isDiscardingProp ?? internalDiscarding;
  const isBusy = isSubmitting || isDiscarding;

  const handleSubmit: SubmitHandler<typeof InboxClassifyFormSchema> = async (values) => {
    if (onSubmit) {
      setInternalSubmitting(true);
      try {
        await onSubmit(values);
      } finally {
        setInternalSubmitting(false);
      }
      return;
    }
    toast.add({
      title: "Item vinculado!",
      description: "O conteúdo foi movido para o módulo selecionado.",
    });
  };

  const handleDiscard = async () => {
    if (!onDiscard) return;
    setInternalDiscarding(true);
    try {
      await onDiscard();
    } finally {
      setInternalDiscarding(false);
    }
  };

  return (
    <Form of={form} onSubmit={handleSubmit} className="flex w-full min-w-0 max-w-120 flex-1 flex-col gap-4">
      <FormischField of={form} path={["discipline"]}>
        {(field) => (
          <Field data-invalid={field.errors !== null} className="flex flex-col gap-1">
            <FieldLabel htmlFor={disciplineId} className="text-sm font-medium">
              1. Vincular à disciplina
            </FieldLabel>
            <Select
              value={field.input ?? null}
              onValueChange={(value) => field.onChange(value ?? undefined)}
            >
              <SelectTrigger
                id={disciplineId}
                aria-invalid={field.errors !== null}
                className="w-full"
                disabled={isBusy}
              >
                <SelectValue placeholder="Selecionar matéria..." />
              </SelectTrigger>
              <SelectContent>
                {disciplines.map((discipline) => (
                  <SelectItem key={discipline.value} value={discipline.value}>
                    {discipline.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
          </Field>
        )}
      </FormischField>

      <FormischField of={form} path={["module"]}>
        {(field) => (
          <Field data-invalid={field.errors !== null} className="flex flex-col gap-1">
            <FieldLabel className="text-sm font-medium">2. Mover para o módulo</FieldLabel>
            <div role="group" aria-label="Módulo de destino" className="flex flex-wrap gap-2">
              {modules.map((module) => (
                <Button
                  key={module.value}
                  type="button"
                  size="sm"
                  variant={field.input === module.value ? "default" : "outline"}
                  aria-pressed={field.input === module.value}
                  disabled={isBusy}
                  onClick={() => field.onChange(module.value)}
                >
                  {module.label}
                </Button>
              ))}
            </div>
            {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
          </Field>
        )}
      </FormischField>

      <div className="flex items-center gap-3">
        <Button type="submit" className="h-10 flex-1" disabled={isBusy}>
          <IconDeviceFloppy className="h-4 w-4" />
          {isSubmitting ? "Salvando..." : "Salvar e vincular"}
        </Button>
        <Button
          type="button"
          variant="destructive"
          onClick={handleDiscard}
          className="h-10"
          disabled={isBusy}
        >
          <IconTrashFilled className="h-4 w-4" />
          {isDiscarding ? "Descartando..." : "Descartar"}
        </Button>
      </div>
    </Form>
  );
}
