"use client";

import { useState } from "react";
import Link from "next/link";
import type { AsyncCardProps } from "../../card-state";
import { OverviewInboxSkeleton } from "../../skeletons/files";
import { Dashboard } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import type { Material } from "@/schemas/dashboard/material-schema";
import { formatMaterialDate } from "@/lib/arquivos-helpers";
import { FileIcon } from "../file-icon";
import { useArquivosContext } from "./context";
import { ClassifyMaterialDialog } from "./classify-material-dialog";

const VISIBLE = 4;

export function InboxCard(state: AsyncCardProps) {
  const { inboxMaterials, disciplines, folders, classifyMaterial, openPreview, isLoading } = useArquivosContext();
  const [materialToClassify, setMaterialToClassify] = useState<Material | null>(null);

  const skeletonItems = inboxMaterials.length
    ? inboxMaterials.slice(0, VISIBLE).map((m) => ({
        id: m.id,
        name: m.title,
        receivedAt: `Recebido em ${formatMaterialDate(m.createdAt)}`,
      }))
    : Array.from({ length: 2 }, (_, index) => ({
        id: `skeleton-${index}`,
        name: "Carregando...",
        receivedAt: "Hoje",
      }));

  return (
    <Dashboard.Card {...state} requestKey="overview-inbox" skeleton={<OverviewInboxSkeleton files={skeletonItems} />}>
      <Dashboard.Card.Header className="flex-row items-baseline justify-between gap-3">
        <Dashboard.Card.Title>Caixa de entrada</Dashboard.Card.Title>
        {inboxMaterials.length > 0 && (
          <Link href="/dashboard/arquivos/inbox" className="text-xs font-medium text-primary hover:underline">
            {inboxMaterials.length} {inboxMaterials.length === 1 ? "pendente" : "pendentes"}
          </Link>
        )}
      </Dashboard.Card.Header>
      <Dashboard.Card.Content className="-mx-2 flex flex-col">
        {inboxMaterials.length > 0 ? (
          inboxMaterials.slice(0, VISIBLE).map((file) => (
            <div key={file.id} className="flex min-w-0 items-center gap-2 rounded-2xl px-2 py-1.5 transition-colors hover:bg-foreground/[0.03]">
              <FileIcon material={file} className="size-5 shrink-0 text-muted-foreground" />
              <button type="button" onClick={() => openPreview(file, inboxMaterials)} aria-label={`Ver prévia de ${file.title}`} className="min-h-11 min-w-0 flex-1 text-left">
                <span className="block truncate text-sm font-medium" title={file.title}>{file.title}</span>
                <span className="block truncate text-xs text-muted-foreground">Recebido em {formatMaterialDate(file.createdAt)}</span>
              </button>
              <Button type="button" variant="outline" size="sm" className="shrink-0" onClick={() => setMaterialToClassify(file)}>
                Classificar
              </Button>
            </div>
          ))
        ) : (
          <p className="px-2 py-4 text-center text-sm text-muted-foreground">
            {isLoading ? "Carregando..." : "Nenhum arquivo para classificar."}
          </p>
        )}
      </Dashboard.Card.Content>

      <ClassifyMaterialDialog
        material={materialToClassify}
        disciplines={[...disciplines, ...folders.map((folder) => ({ id: `folder:${folder.id}`, name: `Pasta: ${folder.name}` }))]}
        open={Boolean(materialToClassify)}
        onOpenChange={(open) => !open && setMaterialToClassify(null)}
        onClassify={classifyMaterial}
      />
    </Dashboard.Card>
  );
}
