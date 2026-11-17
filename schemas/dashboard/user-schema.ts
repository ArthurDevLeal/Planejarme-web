import { serializedDateSchema } from "./shared-schema";
import * as v from "valibot";

export const createUserSchema = v.object({
  name: v.pipe(v.string(), v.minLength(1), v.maxLength(100)),
  email: v.pipe(v.string(), v.email()),
  password: v.pipe(v.string(), v.minLength(6), v.maxLength(255)),
  phone: v.optional(v.string()),
  course: v.optional(v.string()),
  institution: v.optional(v.string()),
  ref: v.optional(v.string()),
});
export type CreateUserInput = v.InferOutput<typeof createUserSchema>;

export const updateUserSchema = v.object({
  name: v.optional(v.pipe(v.string(), v.minLength(1), v.maxLength(100))),
  email: v.optional(v.pipe(v.string(), v.email())),
  password: v.optional(v.pipe(v.string(), v.minLength(6), v.maxLength(255))),
  phone: v.optional(v.string()),
  course: v.optional(v.string()),
  institution: v.optional(v.string()),
  passingScore: v.optional(v.pipe(v.number(), v.finite())),
  maxAbsencePct: v.optional(v.pipe(v.number(), v.finite())),
  defaultGradingSystem: v.optional(v.picklist(["ARITHMETIC", "WEIGHTED"])),
  roundingMode: v.optional(v.picklist(["NEAREST", "UP", "DOWN"])),
  riskEmails: v.optional(v.boolean()),
  weeklyEmails: v.optional(v.boolean()),
});
export type UpdateUserInput = v.InferOutput<typeof updateUserSchema>;

export const changePasswordSchema = v.object({
  currentPassword: v.pipe(
    v.string(),
    v.minLength(6, "A senha atual deve ter ao menos 6 caracteres."),
  ),
  newPassword: v.pipe(
    v.string(),
    v.minLength(6, "A nova senha deve ter ao menos 6 caracteres."),
    v.maxLength(255),
  ),
});
export type ChangePasswordInput = v.InferOutput<typeof changePasswordSchema>;

export const userSchema = v.object({
  id: v.string(),
  name: v.string(),
  email: v.pipe(v.string(), v.email()),
  phone: v.nullable(v.string()),
  course: v.nullable(v.string()),
  institution: v.nullable(v.string()),
  passingScore: v.pipe(v.number(), v.finite()),
  maxAbsencePct: v.pipe(v.number(), v.finite()),
  defaultGradingSystem: v.optional(v.nullable(v.picklist(["ARITHMETIC", "WEIGHTED"]))),
  roundingMode: v.optional(v.picklist(["NEAREST", "UP", "DOWN"])),
  riskEmails: v.optional(v.boolean()),
  weeklyEmails: v.optional(v.boolean()),
  createdAt: serializedDateSchema,
  updatedAt: serializedDateSchema,
});
export type User = v.InferOutput<typeof userSchema>;

export const usageSchema = v.object({
  plan: v.string(),
  usedBytes: v.number(),
  limitBytes: v.number(),
  savedBytes: v.number(),
  maxFileBytes: v.number(),
  maxDisciplinesPerSemester: v.nullable(v.number()),
});
export type Usage = v.InferOutput<typeof usageSchema>;
