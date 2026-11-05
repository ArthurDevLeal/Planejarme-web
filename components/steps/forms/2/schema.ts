import * as v from "valibot";

export const DisciplineFormSchema = v.object({
  name: v.pipe(v.string(), v.minLength(1, "Digite o nome da disciplina."), v.maxLength(150, "Use até 150 caracteres.")),
  hours: v.pipe(v.string(), v.regex(/^\s*[1-9]\d*/, "Informe a carga em horas, ex: 60h.")),
});
