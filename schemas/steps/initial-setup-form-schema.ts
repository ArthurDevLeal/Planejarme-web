import { parseBounded } from "@/lib/wizard-payload";
import * as v from "valibot";

export const InitialSetupFormSchema = v.object({
  course: v.optional(v.string()),
  institution: v.optional(v.string()),
  average: v.optional(
    v.pipe(
      v.string(),
      v.check((value) => !value.trim() || parseBounded(value, 10) !== undefined, "Informe uma nota de 0 a 10."),
    ),
  ),
  absenceLimit: v.optional(
    v.pipe(
      v.string(),
      v.check((value) => !value.trim() || parseBounded(value, 100) !== undefined, "Informe um percentual de 0 a 100."),
    ),
  ),
  averageType: v.picklist(["simple", "weighted"], "Escolha o tipo de média."),
});
