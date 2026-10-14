import { integerString, requiredString } from "@/components/dashboard/new-record/form-helpers";
import * as v from "valibot";

export const ScheduleFormSchema = v.object({
  mode: v.picklist(["create", "edit"]),
  disciplineId: requiredString("Selecione a disciplina"),
  scheduleId: v.optional(v.string()),
  days: v.pipe(v.array(v.pipe(v.number(), v.integer(), v.minValue(0), v.maxValue(6))), v.minLength(1, "Selecione ao menos um dia")),
  startTime: v.pipe(requiredString("Informe o horário inicial"), v.regex(/^\d{2}:\d{2}$/, "Informe um horário válido")),
  durationHours: v.pipe(integerString("Informe a duração"), v.minValue(1, "A duração deve ser de pelo menos 1 hora")),
  applyAllDays: v.boolean(),
});

export type ScheduleFormValues = v.InferOutput<typeof ScheduleFormSchema>;
