import * as v from "valibot";

export const DisciplineFormSchema = v.object({
  name: v.pipe(v.string(), v.minLength(1, "Digite o nome da disciplina.")),
  hours: v.pipe(v.string(), v.minLength(1, "Digite a carga horária.")),
});
