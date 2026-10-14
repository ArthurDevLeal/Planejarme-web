import { serializedDateSchema } from "./shared-schema";
import * as v from "valibot";

export const createUserSchema = v.object({
  name: v.pipe(v.string(), v.minLength(1), v.maxLength(100)),
  email: v.pipe(v.string(), v.email()),
  password: v.pipe(v.string(), v.minLength(6), v.maxLength(255)),
  phone: v.optional(v.string()),
  course: v.optional(v.string()),
  institution: v.optional(v.string()),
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
});
export type UpdateUserInput = v.InferOutput<typeof updateUserSchema>;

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
  createdAt: serializedDateSchema,
  updatedAt: serializedDateSchema,
});
export type User = v.InferOutput<typeof userSchema>;
