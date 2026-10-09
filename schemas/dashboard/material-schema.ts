import { serializedDateSchema } from "./shared-schema";
import * as v from "valibot";

export const createMaterialSchema = v.object({
  title: v.pipe(v.string(), v.minLength(1), v.maxLength(200)),
  type: v.pipe(v.string(), v.minLength(1), v.maxLength(50)),
  url: v.pipe(v.string(), v.url()),
  fileSizeMb: v.optional(v.pipe(v.pipe(v.number(), v.finite()), v.minValue(0))),
  disciplineId: v.optional(v.pipe(v.string(), v.minLength(1))),
});
export type CreateMaterialInput = v.InferOutput<typeof createMaterialSchema>;

export const updateMaterialSchema = v.partial(createMaterialSchema);
export type UpdateMaterialInput = v.InferOutput<typeof updateMaterialSchema>;

export const materialSchema = v.object({
  id: v.string(),
  title: v.string(),
  type: v.string(),
  url: v.string(),
  fileSizeMb: v.nullable(v.pipe(v.number(), v.finite())),
  disciplineId: v.nullable(v.string()),
  discipline: v.optional(
    v.nullable(v.object({ id: v.string(), name: v.string() })),
  ),
  createdAt: serializedDateSchema,
});
export type Material = v.InferOutput<typeof materialSchema>;
