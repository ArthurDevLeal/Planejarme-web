import { decimalString, optionalDecimalString, requiredString } from "@/components/dashboard/new-record/form-helpers";
import * as v from "valibot";

export const EvaluationFormSchema = v.object({
  title: v.pipe(requiredString("Informe o nome da avaliação"), v.maxLength(150, "Use no máximo 150 caracteres.")),
  disciplineId: requiredString("Selecione a disciplina"),
  score: v.pipe(decimalString("Informe a nota"), v.minValue(0), v.maxValue(10, "A nota deve ser de 0 a 10.")),
  weight: v.pipe(optionalDecimalString(), v.check((value) => value === undefined || (value > 0 && value <= 10), "O peso deve ser maior que 0 e no máximo 10.")),
});

export type EvaluationFormValues = v.InferOutput<typeof EvaluationFormSchema>;
