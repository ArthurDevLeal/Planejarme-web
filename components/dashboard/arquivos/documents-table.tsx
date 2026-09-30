"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  IconDownload,
  IconFile,
  IconFileTypeDocx,
  IconFileTypePdf,
  IconTrashFilled,
} from "@tabler/icons-react";

interface Documento {
  id: string;
  nome: string;
  disciplina: string;
  tamanho: string;
  enviadoEm: string;
  url?: string;
}

const dadosIniciais: Documento[] = [
  {
    id: "1",
    nome: "Ebook_Capitulo_1_Grafos.pdf",
    disciplina: "Algoritmos",
    tamanho: "2.4 MB",
    enviadoEm: "10 set 2026",
  },
  {
    id: "2",
    nome: "Roteiro_Laboratorio.docx",
    disciplina: "Física Aplicada",
    tamanho: "850 KB",
    enviadoEm: "8 set 2026",
  },
  {
    id: "3",
    nome: "Lista_Exercicios_Resolvidos.pdf",
    disciplina: "Cálculo I",
    tamanho: "5.1 MB",
    enviadoEm: "1 set 2026",
  },
];

function FileIcon({ nome }: { nome: string }) {
  const extensao = nome.split(".").pop()?.toLowerCase();

  if (extensao === "pdf") return <IconFileTypePdf className="h-4 w-4 shrink-0 text-muted-foreground" />;
  if (extensao === "docx" || extensao === "doc")
    return <IconFileTypeDocx className="h-4 w-4 shrink-0 text-muted-foreground" />;

  return <IconFile className="h-4 w-4 shrink-0 text-muted-foreground" />;
}

export function DocumentsTable() {
  const [documentos, setDocumentos] = React.useState<Documento[]>(dadosIniciais);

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
                <TableCell className="text-muted-foreground">{documento.tamanho}</TableCell>
                <TableCell className="text-muted-foreground">{documento.enviadoEm}</TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      size="icon"
                      variant="secondary"
                      className="h-8 w-8"
                      onClick={() => handleBaixar(documento)}
                    >
                      <IconDownload className="h-4 w-4" />
                      <span className="sr-only">Baixar</span>
                    </Button>
                    <Button
                      size="icon"
                      className="h-8 w-8 bg-destructive/30 text-destructive"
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
              <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                Nenhum documento guardado.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
