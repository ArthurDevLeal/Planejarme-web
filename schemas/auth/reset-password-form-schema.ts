import * as v from "valibot";
import { resetPasswordSchema } from "./auth-schema";

export const ResetPasswordFormSchema = v.pipe(
  v.object({
    password: resetPasswordSchema.entries.password,
    confirm: v.string(),
  }),
  v.forward(
    v.partialCheck(
      [["password"], ["confirm"]],
      (input) => input.password === input.confirm,
      "A confirmação precisa ser igual à nova senha.",
    ),
    ["confirm"],
  ),
);

export type ResetPasswordFormValues = v.InferOutput<typeof ResetPasswordFormSchema>;
