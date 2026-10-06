import { decimalString, optionalDecimalString, requiredString } from "@/components/dashboard/new-record/form-helpers";
import * as v from "valibot";

export const EvaluationFormSchema = v.object({
  title: v.pipe(requiredString("Informe o nome da avaliação"), v.maxLength(150, "Use no máximo 150 caracteres.")),
  disciplineId: requiredString("Selecione a disciplina"),
  score: decimalString("Informe a nota"),
  weight: optionalDecimalString(),
});

export type EvaluationFormValues = v.InferOutput<typeof EvaluationFormSchema>;