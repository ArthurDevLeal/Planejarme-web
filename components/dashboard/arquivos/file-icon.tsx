import { getFileKind, type FileKind } from "@/lib/arquivos-helpers";
import type { Material } from "@/schemas/dashboard/material-schema";
import {
  IconFile,
  IconFileTypeDoc,
  IconFileTypeDocx,
  IconFileTypePdf,
  IconFileTypePpt,
  IconFileTypeTxt,
  IconFileTypeXls,
  IconPhoto,
} from "@tabler/icons-react";

const ICONS: Record<FileKind, typeof IconFile> = {
  pdf: IconFileTypePdf,
  image: IconPhoto,
  text: IconFileTypeTxt,
  word: IconFileTypeDocx,
  "word-legacy": IconFileTypeDoc,
  sheet: IconFileTypeXls,
  slides: IconFileTypePpt,
  other: IconFile,
};

export function FileIcon({ material, className }: { material: Pick<Material, "title" | "type" | "mimeType">; className?: string }) {
  const Icon = ICONS[getFileKind(material)];
  return <Icon className={className} stroke={1.5} aria-hidden />;
}
