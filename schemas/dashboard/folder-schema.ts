import { serializedDateSchema } from "./shared-schema";
import * as v from "valibot";

export const folderSchema = v.object({
  id: v.string(),
  name: v.string(),
  parentId: v.nullable(v.string()),
  disciplineId: v.nullable(v.string()),
  createdAt: serializedDateSchema,
});
export type Folder = v.InferOutput<typeof folderSchema>;

export const folderNameSchema = v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(120));
