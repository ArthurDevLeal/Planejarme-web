import * as v from "valibot";
import { signInSchema } from "./auth-schema";

export const LoginFormSchema = signInSchema;

export type LoginFormValues = v.InferOutput<typeof LoginFormSchema>;
