"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { MenuItem } from "@/components/ui/menu";
import { IconArrowRight, IconDownload, IconShare, IconTrash, IconUsers } from "@tabler/icons-react";
import type { Material } from "@/schemas/dashboard/material-schema";
import { Skeleton } from "@/components/ui/skeleton";
import { useMaterialImage } from "@/hooks/use-task-attachments";
import { formatFileSize, formatMaterialDate, getFileKind } from "@/lib/arquivos-helpers";
import { useArquivosContext } from "./visao-geral/context";
import { DeleteMaterialDialog } from "./delete-material-dialog";
import { ItemMenu } from "./drive/folder-tile";
import { FileIcon } from "./file-icon";

function ImageThumb({ material }: { material: Material }) {
  // A URL assinada muda a cada resposta da API; guardar a primeira evita recarregar a imagem em toda revalidação.
  const [thumbnailUrl] = useState(material.thumbnailUrl);
  const { data, error } = useMaterialImage(thumbnailUrl ? null : material.id);
  // eslint-disable-next-line @next/next/no-img-element -- URL assinada de outro host e com validade curta.
  if (thumbnailUrl) return <img src={thumbnailUrl} alt="" loading="lazy" className="size-10 shrink-0 rounded-xl object-cover" />;
  if (error) return <FileIcon material={material} className="size-6 shrink-0 text-muted-foreground" />;
  if (!data) return <Skeleton className="size-10 shrink-0 rounded-xl" />;
  // eslint-disable-next-line @next/next/no-img-element -- URL assinada de outro host e com validade curta.
  return <img src={data.downloadUrl} alt="" className="size-10 shrink-0 rounded-xl object-cover" />;
}

export function DocumentsList({ files, searching }: { files: Material[]; searching: boolean }) {
  const { openPreview, downloadMaterial, deleteMaterial, isLoading, disciplines, allDisciplines, sharedKeys, drive } = useArquivosContext();
  const [materialToDelete, setMaterialToDelete] = useState<Material | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleConfirmDelete(id: string) {
    setIsDeleting(true);
    try {
      await deleteMaterial(id);
    } finally {
      setIsDeleting(false);
      setMaterialToDelete(null);
    }
  }

  if (files.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        {isLoading ? "Carregando arquivos..." : searching ? "Nenhum arquivo encontrado." : "Nenhum arquivo aqui. Arraste um arquivo para enviar."}
      </p>
    );
  }

  return (
    <>
      <ul className="-mx-2 flex flex-col">
        {files.map((documento) => {
          const place =
            documento.discipline?.name ??
            [...disciplines, ...allDisciplines].find((d) => d.id === documento.disciplineId)?.name ??
            (documento.folderId ? "Minhas pastas" : "Caixa de entrada");
          const shared = sharedKeys.has(`material:${documento.id}`);

          return (
            <li key={documento.id} className="relative flex min-w-0 items-center gap-3 rounded-2xl px-2 py-2 transition-colors hover:bg-foreground/[0.03]">
              {getFileKind(documento) === "image" ? (
                <ImageThumb material={documento} />
              ) : (
                <FileIcon material={documento} className="size-6 shrink-0 text-muted-foreground" />
              )}
              <button
                type="button"
                onClick={() => openPreview(documento, files)}
                aria-label={`Ver prévia de ${documento.title}`}
                className="min-w-0 flex-1 text-left after:absolute after:inset-0 after:rounded-2xl"
              >
                <span className="block truncate text-sm font-medium" title={documento.title}>{documento.title}</span>
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  {shared && <IconUsers className="size-3.5 shrink-0" stroke={1.8} role="img" aria-label="Compartilhado" />}
                  <span className="truncate"><span className={searching ? undefined : "max-md:hidden"}>{place}, </span>{formatFileSize(documento.fileSizeMb)}, {formatMaterialDate(documento.createdAt)}</span>
                </span>
              </button>
              <div className="relative z-10 flex shrink-0">
                <Button type="button" variant="ghost" size="icon-lg" className="text-muted-foreground max-md:hidden md:size-9" onClick={() => downloadMaterial(documento)} aria-label={`Baixar ${documento.title}`} title="Baixar">
                  <IconDownload className="size-4.5" stroke={1.6} />
                </Button>
                <ItemMenu name={documento.title}>
                  <MenuItem className="md:hidden" onClick={() => downloadMaterial(documento)}><IconDownload stroke={1.6} /> Baixar</MenuItem>
                  <MenuItem onClick={() => drive.share({ kind: "material", id: documento.id, name: documento.title })}><IconShare stroke={1.6} /> Compartilhar</MenuItem>
                  <MenuItem onClick={() => drive.move({ kind: "material", material: documento })}><IconArrowRight stroke={1.6} /> Mover para…</MenuItem>
                  <MenuItem destructive onClick={() => setMaterialToDelete(documento)}><IconTrash stroke={1.6} /> Mover para a lixeira</MenuItem>
                </ItemMenu>
              </div>
            </li>
          );
        })}
      </ul>

      <DeleteMaterialDialog
        material={materialToDelete}
        open={Boolean(materialToDelete)}
        onOpenChange={(open) => !open && setMaterialToDelete(null)}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeleting}
      />
    </>
  );
}
