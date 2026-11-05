import { formatMaterialDate, formatFileSize } from "@/lib/arquivos-helpers";
import type { Material } from "@/schemas/dashboard/material-schema";

export function formatInboxDescription(item: {
  createdAt?: string;
  type?: string;
  fileSizeMb?: number | null;
}): string {
  const parts: string[] = [];

  if (item.createdAt) {
    parts.push(`Recebido em ${formatMaterialDate(item.createdAt)}`);
  } else {
    parts.push("Recebido recentemente");
  }

  if (item.fileSizeMb && item.fileSizeMb > 0) {
    parts.push(formatFileSize(item.fileSizeMb));
  } else if (item.type && item.type.toUpperCase() !== "FILE") {
    parts.push(item.type.toUpperCase());
  }

  return parts.join(" · ");
}

export function getPendingInboxMaterials(materials: Material[]): Material[] {
  return materials.filter((m) => {
    const t = (m.type || "").toUpperCase();
    // Anexo de tarefa (RF13) já tem lugar: não entra na caixa de entrada.
    return !m.disciplineId && !m.taskId && !m.folderId && (Boolean(m.storagePath) || (t !== "LINK" && t !== "SHORTCUT"));
  });
}

export function buildTaskPayloadFromMaterial(
  material: Pick<Material, "title">,
  disciplineId: string,
  userId: string,
  dueDate?: string,
) {
  return {
    title: material.title,
    disciplineId,
    dueDate: dueDate ?? new Date().toISOString(),
    priority: "MEDIUM",
    status: "PENDING",
    userId,
  };
}

export function buildShortcutPayloadFromMaterial(disciplineId: string) {
  return {
    type: "SHORTCUT",
    disciplineId,
  };
}

export function buildMaterialPayloadFromMaterial(disciplineId: string) {
  return {
    disciplineId,
  };
}
