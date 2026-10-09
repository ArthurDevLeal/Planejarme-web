import { serializedDateSchema } from "./shared-schema";
import * as v from "valibot";

export const createInboxItemSchema = v.object({
  title: v.optional(v.pipe(v.string(), v.maxLength(200))),
  content: v.pipe(v.string(), v.minLength(1)),
  type: v.pipe(v.string(), v.minLength(1), v.maxLength(50)),
  fileUrl: v.optional(v.pipe(v.string(), v.url())),
  userId: v.pipe(v.string(), v.minLength(1)),
});
export type CreateInboxItemInput = v.InferOutput<typeof createInboxItemSchema>;

export const updateInboxItemSchema = v.partial(
  v.omit(createInboxItemSchema, ["userId"]),
);
export type UpdateInboxItemInput = v.InferOutput<typeof updateInboxItemSchema>;

export const inboxItemSchema = v.object({
  id: v.string(),
  title: v.nullable(v.string()),
  content: v.string(),
  type: v.string(),
  fileUrl: v.nullable(v.string()),
  userId: v.string(),
  createdAt: serializedDateSchema,
});
export type InboxItem = v.InferOutput<typeof inboxItemSchema>;
