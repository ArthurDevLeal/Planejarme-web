"use client";

import { useState } from "react";
import { useSWRConfig } from "swr";
import { Dashboard } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import { IconRefresh } from "@tabler/icons-react";
import { useArquivosContext } from "../visao-geral/context";
import { formatInboxDescription } from "@/lib/inbox-helpers";
import { invalidateResource } from "@/api/invalidate";
import { toast } from "@/components/ui/toast";
import type { Material } from "@/schemas/dashboard/material-schema";
import { DeleteMaterialDialog } from "../delete-material-dialog";

export function InboxContent() {
  const {
    inboxMaterials,
    disciplines,
    folders,
    classifyInboxItem,
    discardInboxItem,
    deleteMaterial,
    openPreview,
    isLoading,
    refetch } = useArquivosContext();

  const { mutate } = useSWRConfig();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [materialToDelete, setMaterialToDelete] = useState<Material | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const disciplineOptions = [
    ...disciplines.map((d) => ({ value: d.id, label: d.name })),
    ...folders.map((folder) => ({ value: `folder:${folder.id}`, label: `Pasta: ${folder.name}` })),
  ];

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await invalidateResource("materials", mutate);
      await refetch();
      toast.add({
        title: "Lista sincronizada!",
        description: "A caixa de entrada foi atualizada com sucesso." });
    } catch {
      toast.add({
        title: "Erro ao atualizar",
        description: "Não foi possível atualizar a caixa de entrada.",
        type: "error" });
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleConfirmDiscard = async (id: string) => {
    setIsDeleting(true);
    try {
      if (discardInboxItem) {
        await discardInboxItem(id);
      } else {
        await deleteMaterial(id);
      }
      setMaterialToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="flex h-full min-h-0 w-full flex-col gap-4">
      <Dashboard.Header
        headerTitle="Caixa de entrada"
        message="Associe os conteúdos capturados pelo bot do WhatsApp às suas respectivas disciplinas"
        Actions={
          <Button
            size="lg"
            variant="secondary"
            className="h-12"
            onClick={handleRefresh}
            disabled={isRefreshing}
          >
            <IconRefresh className={isRefreshing ? "animate-spin" : ""} /> Atualizar
          </Button>
        }
      />

      {isLoading && inboxMaterials.length === 0 ? (
        <div className="card-grid gap-5">
          {Array.from({ length: 3 }).map((_, index) => (
            <Dashboard.Arquivos.Inbox.Card
              key={`loading-${index}`}
              title="Carregando..."
              description="Buscando arquivo..."
              disciplines={[]}
              isLoading
            />
          ))}
        </div>
      ) : inboxMaterials.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 px-4 text-center rounded-3xl border border-dashed border-border/80 bg-muted/20">
          <h3 className="text-base font-semibold text-foreground">
            Nenhum arquivo para classificar
          </h3>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Arquivos e links enviados ficam aqui até você escolher a disciplina.
          </p>
        </div>
      ) : (
        <div className="card-grid gap-5">
          {inboxMaterials.map((item) => (
            <Dashboard.Arquivos.Inbox.Card
              key={item.id}
              title={item.title}
              onPreview={() => openPreview(item, inboxMaterials)}
              description={formatInboxDescription(item)}
              disciplines={disciplineOptions}
              onClassify={(values) =>
                classifyInboxItem(item, values.discipline, values.module)
              }
              onDiscard={() => setMaterialToDelete(item)}
              isDiscarding={isDeleting && materialToDelete?.id === item.id}
            />
          ))}
        </div>
      )}

      <DeleteMaterialDialog
        material={materialToDelete}
        open={Boolean(materialToDelete)}
        onOpenChange={(open) => !open && setMaterialToDelete(null)}
        onConfirm={handleConfirmDiscard}
        isDeleting={isDeleting}
      />
    </div>
  );
}
