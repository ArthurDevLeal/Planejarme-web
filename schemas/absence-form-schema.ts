import { requiredString } from "@/components/dashboard/new-record/form-helpers";
import * as v from "valibot";

export const AbsenceFormSchema = v.object({
  disciplineId: requiredString("Selecione a disciplina"),
  date: requiredString("Selecione a data da falta"),
});

export type AbsenceFormValues = v.InferOutput<typeof AbsenceFormSchema>;
