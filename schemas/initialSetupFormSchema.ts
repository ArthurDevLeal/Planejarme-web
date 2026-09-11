import * as v from "valibot";

export const InitialSetupFormSchema = v.object({
  course: v.optional(v.string()),
  institution: v.optional(v.string()),
  average: v.optional(v.string()),
  absenceLimit: v.optional(v.string()),
  averageType: v.picklist(["simple", "weighted"], "Tipo de média inválido"),
});
