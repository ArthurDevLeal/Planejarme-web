import { integerString, requiredString } from "@/components/dashboard/new-record/form-helpers";
import { createScheduleSchema } from "@/schemas/dashboard/schedule-schema";
import * as v from "valibot";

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
});

export type DisciplineFormValues = v.InferOutput<typeof DisciplineFormSchema>;

