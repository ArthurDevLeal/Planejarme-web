import * as v from "valibot";

export const signInSchema = v.object({
  email: v.pipe(v.string(), v.email("Email inválido")),
  password: v.pipe(
    v.string(),
    v.minLength(6, "A senha deve ter pelo menos 6 caracteres."),
    v.maxLength(255, "A senha deve ter no máximo 255 caracteres."),
  ),
});
export type SignInInput = v.InferOutput<typeof signInSchema>;

export const signInResponseSchema = v.object({
  token: v.pipe(v.string(), v.nonEmpty()),
});
export type SignInResponse = v.InferOutput<typeof signInResponseSchema>;
