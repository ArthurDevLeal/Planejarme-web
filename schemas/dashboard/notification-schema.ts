import { serializedDateSchema } from "./shared-schema";
import * as v from "valibot";

export const createNotificationSchema = v.object({
  title: v.pipe(v.string(), v.minLength(1), v.maxLength(200)),
  message: v.pipe(v.string(), v.minLength(1)),
  type: v.pipe(v.string(), v.minLength(1), v.maxLength(50)),
  userId: v.pipe(v.string(), v.minLength(1)),
});
export type CreateNotificationInput = v.InferOutput<
  typeof createNotificationSchema
>;

export const updateNotificationSchema = v.partial(
  v.omit(createNotificationSchema, ["userId"]),
);
export type UpdateNotificationInput = v.InferOutput<
  typeof updateNotificationSchema
>;

export const notificationSchema = v.object({
  id: v.string(),
  title: v.string(),
  message: v.string(),
  type: v.string(),
  read: v.boolean(),
  userId: v.string(),
  createdAt: serializedDateSchema,
});
export type Notification = v.InferOutput<typeof notificationSchema>;
