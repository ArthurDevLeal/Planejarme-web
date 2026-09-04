import * as v from "valibot";

export const FormSchema = v.object({
  fullName: v.pipe(v.string(), v.minLength(3, "O nome completo deve ter pelo menos 3 caracteres.")),
  number: v.pipe(v.string(), v.minLength(11, "O número de telefone deve ter pelo menos 11 caracteres.")),
  email: v.pipe(v.string(), v.email("O e-mail deve ser válido.")),
  password: v.pipe(
    v.string(),
    v.minLength(6, "A senha deve ter pelo menos 6 caracteres."),
    v.maxLength(100, "A senha deve ter no máximo 100 caracteres."),
  ),
});
