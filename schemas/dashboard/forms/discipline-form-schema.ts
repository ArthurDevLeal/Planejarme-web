import { integerString, requiredString } from "@/components/dashboard/new-record/form-helpers";
import { createScheduleSchema } from "@/schemas/dashboard/schedule-schema";
import * as v from "valibot";

export const DayScheduleSchema = v.object({
  dayOfWeek: createScheduleSchema.entries.dayOfWeek,
  startTime: v.optional(v.nullable(v.string())),
  durationHours: v.optional(v.number()),
  endTime: v.optional(v.nullable(v.string())),
});

export type DaySchedule = v.InferOutput<typeof DayScheduleSchema>;

export const DisciplineFormSchema = v.object({
  name: v.pipe(
    requiredString("Informe o nome da disciplina"),
    v.maxLength(150, "Use no máximo 150 caracteres."),
  ),
  workloadHours: v.pipe(
    integerString("Informe a carga horária"),
    v.minValue(1, "A carga horária deve ser maior que zero"),
  ),
  days: v.pipe(v.array(createScheduleSchema.entries.dayOfWeek), v.minLength(1, "Selecione ao menos um dia")),
  startTime: v.optional(v.string()),
  durationHours: v.optional(v.number()),
  endTime: v.optional(v.string()),
  schedules: v.optional(v.array(DayScheduleSchema)),
  // Aparência escolhida no formulário; sem escolha a API fica com o visual padrão.
  color: v.optional(v.number()),
  icon: v.optional(v.string()),
});

export type DisciplineFormValues = v.InferOutput<typeof DisciplineFormSchema>;


