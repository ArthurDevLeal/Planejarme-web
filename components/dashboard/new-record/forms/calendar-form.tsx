"use client";

import type { CalendarEvent } from "@/components/dashboard/tarefas/calendario/types";
import { Input } from "@/components/ui/input";
import { SegmentedSwitch } from "@/components/ui/segmented-switch";
import { toast } from "@/components/ui/toast";
import { CALENDAR_EVENT_KINDS, CalendarEventFormSchema } from "@/schemas/dashboard/forms/event-form-schema";
import { Form, Field as FormischField, SubmitHandler, useField, useForm } from "@formisch/react";
import { NewRecordShell } from "../shell";
import { NewRecordField } from "../field";
import { pillClass } from "../config";
import { DateInput, DifficultyPicker, SubjectSelect } from "../controls";
import type { DisciplineOption } from "../types";
import { useRecordIntegration } from "../integration";
/** Extras opcionais: valores iniciais (ex.: célula clicada) e callback com o evento criado. */
export type CalendarFormExtras = {
  defaults?: { kind?: "task" | "evaluation"; date?: string; time?: string };
  onSubmit?: (event: CalendarEvent) => void;
};

const KIND_LABEL: Record<"task" | "evaluation", string> = {
  task: "Tarefa",
  evaluation: "Avaliação",
};

const PRIORITY_LABEL = { low: "Baixa", medium: "Média", high: "Alta" } as const;

const KIND_OPTIONS = CALENDAR_EVENT_KINDS.map((value) => ({ value, label: KIND_LABEL[value] }));

export function CalendarForm({
  disciplines,
  onClose,
  onBack,
  calendar,
}: {
  disciplines: DisciplineOption[];
  onClose: () => void;
  onBack?: () => void;
  calendar?: CalendarFormExtras;
}) {
  const form = useForm({
    schema: CalendarEventFormSchema,
    initialInput: {
      kind: calendar?.defaults?.kind ?? "task",
      date: calendar?.defaults?.date ?? "",
      time: calendar?.defaults?.time ?? "08:00",
      priority: "low",
    },
  });
  const integration = useRecordIntegration();
  const kind = useField(form, { path: ["kind"] }).input;

  const handleSubmit: SubmitHandler<typeof CalendarEventFormSchema> = async (values) => {
    if (integration?.createCalendarEvent) {
      const saved = await integration.createCalendarEvent(values);
      if (saved) onClose();
      return;
    }
    const base = {
      id: `calendar-${crypto.randomUUID()}`,
      title: values.title,
      // No calendário a disciplina é identificada pelo nome.
      subject: disciplines.find((d) => d.id === values.disciplineId)?.name ?? values.disciplineId,
      date: values.date,
      time: values.time,
    };

    const event: CalendarEvent =
      values.kind === "task"
        ? { ...base, kind: "task", status: "pending", priority: PRIORITY_LABEL[values.priority] }
        : { ...base, kind: "evaluation", grade: null };

    calendar?.onSubmit?.(event); // TODO: chamar a API
    toast.add({ title: "Evento adicionado!", description: "Ele já aparece no seu calendário." });
    onClose();
  };

  return (
    <Form of={form} onSubmit={handleSubmit} className="flex flex-col gap-2">
      <NewRecordShell id="calendar" onBack={onBack}>
        <FormischField of={form} path={["title"]}>
          {(field) => (
            <NewRecordField label="Título" htmlFor="calendar-title" errors={field.errors}>
              <Input
                {...field.props}
                id="calendar-title"
                value={field.input ?? ""}
                aria-invalid={field.errors !== null}
                placeholder="Digite o título aqui..."
                className={pillClass}
              />
            </NewRecordField>
          )}
        </FormischField>

        <FormischField of={form} path={["kind"]}>
          {(field) => (
            <NewRecordField label="Tipo de evento" htmlFor="calendar-kind" errors={field.errors}>
              <SegmentedSwitch
                id="calendar-kind"
                aria-label="Tipo de evento"
                aria-invalid={field.errors !== null}
                value={field.input ?? "task"}
                onValueChange={field.onChange}
                options={KIND_OPTIONS}
                className="w-full"
              />
            </NewRecordField>
          )}
        </FormischField>

        <FormischField of={form} path={["disciplineId"]}>
          {(field) => (
            <NewRecordField label="Disciplina" htmlFor="calendar-discipline" errors={field.errors}>
              <SubjectSelect
                id="calendar-discipline"
                value={field.input}
                onChange={field.onChange}
                disciplines={disciplines}
              />
            </NewRecordField>
          )}
        </FormischField>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <FormischField of={form} path={["date"]}>
            {(field) => (
              <NewRecordField label="Data" htmlFor="calendar-date" errors={field.errors}>
                <DateInput
                  {...field.props}
                  id="calendar-date"
                  value={field.input ?? ""}
                  aria-invalid={field.errors !== null}
                />
              </NewRecordField>
            )}
          </FormischField>

          <FormischField of={form} path={["time"]}>
            {(field) => (
              <NewRecordField label="Horário" htmlFor="calendar-time" errors={field.errors}>
                <Input
                  {...field.props}
                  id="calendar-time"
                  type="time"
                  step={300}
                  value={field.input ?? ""}
                  aria-invalid={field.errors !== null}
                  className={pillClass}
                />
              </NewRecordField>
            )}
          </FormischField>
        </div>

        {kind === "task" && (
          <FormischField of={form} path={["priority"]}>
            {(field) => (
              <NewRecordField label="Selecione a dificuldade" errors={field.errors}>
                <DifficultyPicker value={field.input} onChange={field.onChange} />
              </NewRecordField>
            )}
          </FormischField>
        )}
      </NewRecordShell>
    </Form>
  );
}
