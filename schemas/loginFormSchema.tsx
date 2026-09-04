import * as v from "valibot";

export const LoginFormSchema = v.object({
  email: v.pipe(v.string(), v.email("O e-mail deve ser válido.")),
  password: v.pipe(v.string(), v.minLength(1, "A senha é obrigatória.")),
});

export type LoginFormValues = v.InferOutput<typeof LoginFormSchema>;
