import { serializedDateSchema } from "./shared-schema";
import * as v from "valibot";

const targetKind = v.picklist(["material", "folder", "discipline"]);
const target = v.object({ kind: targetKind, id: v.string(), name: v.string() });
export type ShareTarget = v.InferOutput<typeof target>;
export type ShareExpiry = "1h" | "1d" | "7d" | "30d";

export const shareLinkSchema = v.object({
  id: v.string(),
  token: v.string(),
  expiresAt: serializedDateSchema,
});

export const mySharesSchema = v.object({
  links: v.array(v.object({ ...shareLinkSchema.entries, target })),
  invites: v.array(v.object({ id: v.string(), email: v.string(), target })),
});
export type MyShares = v.InferOutput<typeof mySharesSchema>;

export const shareInviteSchema = v.object({ id: v.string(), email: v.string() });

export const receivedSharesSchema = v.array(
  v.object({ id: v.string(), ownerName: v.string(), createdAt: serializedDateSchema, target }),
);
export type ReceivedShare = v.InferOutput<typeof receivedSharesSchema>[number];

const sharedFolder = v.object({ id: v.string(), name: v.string() });

export const sharedContentSchema = v.object({
  name: v.string(),
  kind: targetKind,
  ownerName: v.string(),
  expiresAt: v.nullable(serializedDateSchema),
  path: v.array(sharedFolder),
  folders: v.array(sharedFolder),
  files: v.array(
    v.object({
      id: v.string(),
      title: v.string(),
      type: v.string(),
      mimeType: v.nullable(v.string()),
      fileSizeMb: v.nullable(v.number()),
      createdAt: serializedDateSchema,
      isUpload: v.boolean(),
    }),
  ),
});
export type SharedContent = v.InferOutput<typeof sharedContentSchema>;

export const sharedFileUrlSchema = v.object({ url: v.string() });
