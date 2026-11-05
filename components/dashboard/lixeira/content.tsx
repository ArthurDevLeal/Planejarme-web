"use client";

import { useState } from "react";
import { Card } from "@/components/dashboard/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { useTrash } from "@/hooks/use-trash";
import type { TrashKind } from "@/schemas/dashboard/trash-schema";
import { ApiException } from "@/types/api";
import { IconArrowBackUp, IconChecklist, IconFileText, IconFolder, IconLink, IconTrash } from "@tabler/icons-react";

type Row = { kind: TrashKind; id: string; title: string; subtitle: string; purgeAt: string; isLink?: boolean };

function daysLeft(purgeAt: string) {
  const days = Math.max(0, Math.ceil((Date.parse(purgeAt) - Date.now()) / 86_400_000));
  return days === 0 ? "Sai hoje" : days === 1 ? "Sai amanhã" : `Sai em ${days} dias`;
}

function errorMessage(err: unknown, fallback: string) {
  return err instanceof ApiException ? err.message : fallback;
}

export function LixeiraContent() {
  const { trash, isLoading, error, restore, deleteForever } = useTrash();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<Row | null>(null);

  const rows: Row[] = [
    ...(trash?.tasks ?? []).map((task) => ({
      kind: "task" as const,
      id: task.id,
      title: task.title,
      subtitle: task.discipline?.name ? `Tarefa de ${task.discipline.name}` : "Tarefa",
      purgeAt: task.purgeAt })),
    ...(trash?.materials ?? []).map((material) => {
      const isLink = !material.storagePath;
      return {
        kind: "material" as const,
        id: material.id,
        title: material.title,
        subtitle: `${isLink ? "Link" : "Arquivo"}${material.discipline?.name ? ` de ${material.discipline.name}` : ""}`,
        purgeAt: material.purgeAt,
        isLink };
    }),
    ...(trash?.folders ?? []).map((folder) => ({
      kind: "folder" as const,
      id: folder.id,
      title: folder.name,
      subtitle: folder.fileCount === 1 ? "Pasta com 1 arquivo" : `Pasta com ${folder.fileCount} arquivos`,
      purgeAt: folder.purgeAt })),
  ].sort((a, b) => a.purgeAt.localeCompare(b.purgeAt));

  async function handleRestore(row: Row) {
    setBusyId(row.id);
    try {
      await restore(row.kind, row.id);
      toast.add({ type: "success", title: "Item restaurado", description: `"${row.title}" voltou para a sua lista.` });
    } catch (err) {
      toast.add({ type: "error", title: "Não foi possível restaurar", description: errorMessage(err, "Tente novamente.") });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteForever() {
    if (!confirming) return;
    const row = confirming;
    setBusyId(row.id);
    try {
      await deleteForever(row.kind, row.id);
      toast.add({ type: "success", title: "Excluído de vez", description: `"${row.title}" foi apagado.` });
      setConfirming(null);
    } catch (err) {
      toast.add({ type: "error", title: "Não foi possível excluir", description: errorMessage(err, "Tente novamente.") });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <Card aria-label="Lixeira">
      <Card.Header>
        <Card.Title>Itens excluídos</Card.Title>
        <Card.Description>
          Tarefas, materiais, pastas e links excluídos ficam aqui por {trash?.retentionDays ?? 30} dias. Depois disso são
          apagados de vez.
        </Card.Description>
      </Card.Header>

      <Card.Content>
        {error ? (
          <p role="alert" className="py-6 text-sm text-destructive">{error.message}</p>
        ) : isLoading && !trash ? (
          <p role="status" className="py-6 text-sm text-muted-foreground">Carregando a lixeira...</p>
        ) : rows.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            A lixeira está vazia. O que você excluir aparece aqui e pode ser restaurado.
          </p>
        ) : (
          <ul className="flex flex-col divide-y divide-border">
            {rows.map((row) => {
              const Icon = row.kind === "task" ? IconChecklist : row.kind === "folder" ? IconFolder : row.isLink ? IconLink : IconFileText;
              return (
                <li key={`${row.kind}-${row.id}`} className="flex flex-wrap items-center gap-3 py-3">
                  <Icon className="size-5 shrink-0 text-muted-foreground" aria-hidden />
                  <span className="flex min-w-0 flex-1 basis-48 flex-col">
                    <span className="truncate text-sm font-medium text-foreground">{row.title}</span>
                    <span className="text-xs text-muted-foreground">{row.subtitle}</span>
                  </span>
                  <span className="text-xs text-muted-foreground tabular-nums">{daysLeft(row.purgeAt)}</span>
                  <span className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={busyId === row.id}
                      onClick={() => void handleRestore(row)}
                    >
                      <IconArrowBackUp className="size-4" aria-hidden />
                      Restaurar
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon-sm"
                      disabled={busyId === row.id}
                      onClick={() => setConfirming(row)}
                      aria-label={`Excluir "${row.title}" de vez`}
                    >
                      <IconTrash aria-hidden />
                    </Button>
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </Card.Content>

      <Dialog open={confirming !== null} onOpenChange={(open) => !open && busyId === null && setConfirming(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader className="gap-2">
            <DialogTitle className="text-lg font-semibold">Excluir de vez</DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">&quot;{confirming?.title}&quot;</span> será apagado
              {confirming?.kind === "task" ? " junto com os anexos" : confirming?.kind === "folder" ? " com tudo o que está dentro" : ""}. Não dá para desfazer.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex gap-2 sm:justify-end">
            <Button type="button" variant="outline" disabled={busyId !== null} onClick={() => setConfirming(null)}>
              Cancelar
            </Button>
            <Button type="button" variant="destructive" disabled={busyId !== null} onClick={() => void handleDeleteForever()}>
              <IconTrash className="size-4" />
              {busyId !== null ? "Excluindo..." : "Excluir de vez"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
