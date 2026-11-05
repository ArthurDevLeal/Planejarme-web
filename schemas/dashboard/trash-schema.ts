import * as v from "valibot";
import { serializedDateSchema } from "./shared-schema";

const disciplineName = v.optional(v.nullable(v.object({ name: v.string() })));

export const trashSchema = v.object({
  retentionDays: v.number(),
  tasks: v.array(
    v.object({
      id: v.string(),
      title: v.string(),
      dueDate: serializedDateSchema,
      deletedAt: serializedDateSchema,
      purgeAt: serializedDateSchema,
      discipline: disciplineName,
    }),
  ),
  materials: v.array(
    v.object({
      id: v.string(),
      title: v.string(),
      type: v.string(),
      url: v.string(),
      storagePath: v.optional(v.nullable(v.string())),
      deletedAt: serializedDateSchema,
      purgeAt: serializedDateSchema,
      discipline: disciplineName,
    }),
  ),
  folders: v.optional(
    v.array(
      v.object({
        id: v.string(),
        name: v.string(),
        fileCount: v.number(),
        deletedAt: serializedDateSchema,
        purgeAt: serializedDateSchema,
      }),
    ),
    [],
  ),
});
export type Trash = v.InferOutput<typeof trashSchema>;
export type TrashKind = "task" | "material" | "folder";
