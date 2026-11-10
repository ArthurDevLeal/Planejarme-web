import { serializedDateSchema } from "./shared-schema";
import * as v from "valibot";

export const createMaterialSchema = v.object({
  title: v.pipe(v.string(), v.minLength(1), v.maxLength(200)),
  type: v.pipe(v.string(), v.minLength(1), v.maxLength(50)),
  url: v.optional(v.string(), ""),
  fileSizeMb: v.optional(v.nullable(v.pipe(v.pipe(v.number(), v.finite()), v.minValue(0)))),
  disciplineId: v.optional(v.nullable(v.string())),
  taskId: v.optional(v.nullable(v.string())),
  folderId: v.optional(v.nullable(v.string())),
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
  mimeType: v.optional(v.nullable(v.string())),
  storagePath: v.optional(v.nullable(v.string())),
  sizeBytes: v.optional(v.nullable(v.number())),
  originalSizeBytes: v.optional(v.nullable(v.number())),
  thumbnailUrl: v.optional(v.nullable(v.string())),
  disciplineId: v.nullable(v.string()),
  taskId: v.optional(v.nullable(v.string())),
  folderId: v.optional(v.nullable(v.string())),
  discipline: v.optional(
    v.nullable(v.object({
      id: v.string(),
      name: v.string(),
      semesterId: v.optional(v.nullable(v.string())),
    })),
  ),
  createdAt: serializedDateSchema,
});
export type Material = v.InferOutput<typeof materialSchema>;

export const downloadUrlSchema = v.object({
  downloadUrl: v.string(),
});
export type DownloadUrlResponse = v.InferOutput<typeof downloadUrlSchema>;
