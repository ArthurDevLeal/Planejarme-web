import * as v from 'valibot';

export const signInSchema = v.object({
  email: v.pipe(v.string(), v.email('Email inválido')),
  password: v.pipe(v.string(), v.minLength(6), v.maxLength(255)),
});
export type SignInInput = v.InferOutput<typeof signInSchema>;

export const signInResponseSchema = v.object({
  token: v.string(),
});
export type SignInResponse = v.InferOutput<typeof signInResponseSchema>;