"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  IconDownload,
  IconFile,
  IconFileTypeDocx,
  IconFileTypePdf,
  IconPhoto,
  IconTrashFilled,
} from "@tabler/icons-react";
import type { Material } from "@/schemas/dashboard/material-schema";
import { formatFileSize, formatMaterialDate } from "@/lib/arquivos-helpers";
import { useArquivosContext } from "./visao-geral/context";
import { DeleteMaterialDialog } from "./delete-material-dialog";

function FileIcon({ nome, type }: { nome: string; type?: string }) {
  const extensao = (nome.split(".").pop() || type || "").toLowerCase();

  if (extensao === "pdf") {
    return <IconFileTypePdf className="h-4 w-4 shrink-0 text-muted-foreground" />;
  }
  if (extensao === "docx" || extensao === "doc") {
    return <IconFileTypeDocx className="h-4 w-4 shrink-0 text-muted-foreground" />;
  }
  if (["png", "jpg", "jpeg", "webp"].includes(extensao)) {
    return <IconPhoto className="h-4 w-4 shrink-0 text-muted-foreground" />;
  }

  return <IconFile className="h-4 w-4 shrink-0 text-muted-foreground" />;
}

export function DocumentsTable() {
  const {
    filteredDocuments,
    downloadMaterial,
    deleteMaterial,
    isLoading,
    disciplines,
    selectedFilter,
    selectedDiscipline,
    searchQuery,
  } = useArquivosContext();
  const [materialToDelete, setMaterialToDelete] = React.useState<Material | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);

  async function handleConfirmDelete(id: string) {
    setIsDeleting(true);
    try {
      await deleteMaterial(id);
    } finally {
      setIsDeleting(false);
      setMaterialToDelete(null);
    }
  }

  return (
    <>
      <div className="overflow-hidden rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Arquivo</TableHead>
              <TableHead>Disciplina</TableHead>
              <TableHead>Tamanho</TableHead>
              <TableHead>Enviado em</TableHead>
              <TableHead className="w-15 text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredDocuments.length ? (
              filteredDocuments.map((documento) => {
                const disciplineName =
                  documento.discipline?.name ||
                  (documento.disciplineId
                    ? disciplines.find((d) => d.id === documento.disciplineId)?.name
                    : null);

                return (
                  <TableRow key={documento.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <FileIcon nome={documento.title} type={documento.type} />
                        <span className="truncate max-w-[280px]" title={documento.title}>
                          {documento.title}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {disciplineName ? (
                        <span>{disciplineName}</span>
                      ) : (
                        <span className="text-muted-foreground italic text-xs">
                          Avulso / Caixa de entrada
                        </span>
                      )}
                    </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatFileSize(documento.fileSizeMb)}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatMaterialDate(documento.createdAt)}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => downloadMaterial(documento)}
                        aria-label={`Baixar ${documento.title}`}
                      >
                        <IconDownload className="h-4 w-4" />
                        <span className="sr-only">Baixar</span>
                      </Button>
                      <Button
                        size="icon"
                        className="h-8 w-8"
                        variant={"destructive"}
                        onClick={() => setMaterialToDelete(documento)}
                        aria-label={`Remover ${documento.title}`}
                      >
                        <IconTrashFilled className="h-4 w-4" />
                        <span className="sr-only">Remover</span>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })
          ) : (
            <TableRow>
                <TableCell
                  colSpan={5}
                  className="h-24 text-center text-muted-foreground"
                >
                  {isLoading
                    ? "Carregando documentos..."
                    : selectedFilter !== "Todos" ||
                        (selectedDiscipline !== "all" && Boolean(selectedDiscipline)) ||
                        Boolean(searchQuery)
                      ? "Nenhum documento encontrado para os filtros selecionados."
                      : "Nenhum documento guardado."}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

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
