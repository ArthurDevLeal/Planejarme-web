"use client";

import * as React from "react";
import { dadosIniciais, type Documento } from "./table-data";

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
  IconTrashFilled,
} from "@tabler/icons-react";

function FileIcon({ nome }: { nome: string }) {
  const extensao = nome.split(".").pop()?.toLowerCase();

  if (extensao === "pdf")
    return (
      <IconFileTypePdf className="h-4 w-4 shrink-0 text-muted-foreground" />
    );
  if (extensao === "docx" || extensao === "doc")
    return (
      <IconFileTypeDocx className="h-4 w-4 shrink-0 text-muted-foreground" />
    );

  return <IconFile className="h-4 w-4 shrink-0 text-muted-foreground" />;
}

export function DocumentsTable() {
  const [documentos, setDocumentos] =
    React.useState<Documento[]>(dadosIniciais);

  function handleBaixar(documento: Documento) {
    if (!documento.url) return;
    window.open(documento.url, "_blank");
  }

  function handleRemover(id: string) {
    setDocumentos((prev) => prev.filter((d) => d.id !== id));
  }

  return (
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
          {documentos.length ? (
            documentos.map((documento) => (
              <TableRow key={documento.id}>
                <TableCell className="font-medium">
                  <div className="flex items-center gap-2">
                    <FileIcon nome={documento.nome} />
                    <span>{documento.nome}</span>
                  </div>
                </TableCell>
                <TableCell>{documento.disciplina}</TableCell>
                <TableCell className="text-muted-foreground">
                  {documento.tamanho}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {documento.enviadoEm}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => handleBaixar(documento)}
                    >
                      <IconDownload className="h-4 w-4" />
                      <span className="sr-only">Baixar</span>
                    </Button>
                    <Button
                      size="icon"
                      className="h-8 w-8 "
                      variant={"destructive"}
                      onClick={() => handleRemover(documento.id)}
                    >
                      <IconTrashFilled className="h-4 w-4" />
                      <span className="sr-only">Remover</span>
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell
                colSpan={5}
                className="h-24 text-center text-muted-foreground"
              >
                Nenhum documento guardado.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
