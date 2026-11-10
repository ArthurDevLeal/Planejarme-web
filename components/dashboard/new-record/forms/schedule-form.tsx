"use client";

import { useRecordIntegration } from "../integration";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { ScheduleFormSchema, type ScheduleFormValues } from "@/schemas/dashboard/forms/schedule-form-schema";
import { Form, Field as FormischField, SubmitHandler, useField, useForm } from "@formisch/react";
import { pillClass } from "../config";
import { NewRecordField, NewRecordSection } from "../field";
import { NewRecordShell } from "../shell";
import type { DisciplineOption } from "../types";
import { SubjectSelect, WeekdayPicker } from "../controls";

export type ScheduleFormExtras = {
  defaults: { mode: "create" | "edit"; disciplineId: string; scheduleId?: string; days?: number[]; startTime?: string | null; durationHours?: number; applyAllDays?: boolean };
  onSubmit?: (values: ScheduleFormValues) => Promise<boolean>;
};

export function ScheduleForm({ disciplines, onClose, onBack, schedule }: { disciplines: DisciplineOption[]; onClose: () => void; onBack?: () => void; schedule?: ScheduleFormExtras }) {
  const integration = useRecordIntegration();
  const defaults = schedule?.defaults;
  const form = useForm({ schema: ScheduleFormSchema, initialInput: { mode: defaults?.mode ?? "create", disciplineId: defaults?.disciplineId ?? disciplines[0]?.id ?? "", scheduleId: defaults?.scheduleId ?? "", days: defaults?.days ?? [], startTime: defaults?.startTime ?? "08:00", durationHours: String(defaults?.durationHours ?? 1), applyAllDays: defaults?.applyAllDays ?? true } });

  const handleSubmit: SubmitHandler<typeof ScheduleFormSchema> = async (values) => {
    if (schedule?.onSubmit) {
      if (await schedule.onSubmit(values)) onClose();
      return;
    }
    toast.add({ type: "error", title: "Horário não salvo", description: "Nenhum fluxo de horário foi configurado." });
  };

  const mode = useField(form, { path: ["mode"] }).input ?? defaults?.mode ?? "create";
  return <Form of={form} onSubmit={handleSubmit} className="flex flex-col gap-2"><fieldset disabled={Boolean(integration?.isSaving)} className="contents"><NewRecordShell id="schedule" onBack={onBack}>
        <NewRecordSection title="Aula">
    <FormischField of={form} path={["disciplineId"]}>{(field) => <NewRecordField label="Disciplina" htmlFor="schedule-discipline" errors={field.errors}>{mode === "create" ? <SubjectSelect id="schedule-discipline" value={field.input} onChange={field.onChange} disciplines={disciplines} /> : <Input id="schedule-discipline" value={disciplines.find((item) => item.id === field.input)?.name ?? ""} disabled className={pillClass} />}</NewRecordField>}</FormischField>
    {mode === "create" ? <FormischField of={form} path={["days"]}>{(field) => <NewRecordField label="Dias da aula" errors={field.errors}><WeekdayPicker value={field.input ?? []} onChange={field.onChange} /></NewRecordField>}</FormischField> : <FormischField of={form} path={["days"]}>{(field) => <NewRecordField label="Dia da aula" errors={field.errors}><Input value={field.input?.map((day) => ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"][day]).join(", ") ?? ""} disabled className={pillClass} /></NewRecordField>}</FormischField>}
    <FormischField of={form} path={["startTime"]}>{(field) => <NewRecordField label="Horário inicial" htmlFor="schedule-start" errors={field.errors}><Input {...field.props} id="schedule-start" type="time" step={300} value={field.input ?? ""} aria-invalid={field.errors !== null} className={pillClass} /></NewRecordField>}</FormischField>
    <FormischField of={form} path={["durationHours"]}>{(field) => <NewRecordField label="Duração em horas" htmlFor="schedule-duration" errors={field.errors}><Input {...field.props} id="schedule-duration" type="number" min={1} step={1} value={field.input ?? 1} aria-invalid={field.errors !== null} className={pillClass} /></NewRecordField>}</FormischField>
    {mode === "edit" && <FormischField of={form} path={["applyAllDays"]}>{(field) => <label className="flex min-h-11 items-center gap-3 rounded-2xl bg-card px-4 py-3 text-sm text-foreground ring-1 ring-foreground/[0.07]"><Input {...field.props} id="schedule-all-days" type="checkbox" checked={Boolean(field.input)} onChange={(event) => field.onChange(event.currentTarget.checked)} className="size-4" /><span>Aplicar este horário a todos os dias da disciplina</span></label>}</FormischField>}
  </NewRecordSection>
      </NewRecordShell></fieldset></Form>;
}
