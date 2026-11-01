import * as v from "valibot";
import { forgotPasswordSchema } from "./auth-schema";

export const ForgotPasswordFormSchema = forgotPasswordSchema;

export type ForgotPasswordFormValues = v.InferOutput<typeof ForgotPasswordFormSchema>;
