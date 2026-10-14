"use client";

import { useState } from "react";
import type { AsyncCardProps } from "../../card-state";
import { OverviewInboxSkeleton } from "../../skeletons/files";
import { Dashboard } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import { IconExternalLinkFilled, IconFilesFilled } from "@tabler/icons-react";
import type { Material } from "@/schemas/dashboard/material-schema";
import { formatMaterialDate } from "@/lib/arquivos-helpers";
import { useArquivosContext } from "./context";
import { ClassifyMaterialDialog } from "./classify-material-dialog";

export function InboxCard(state: AsyncCardProps) {
  const { inboxMaterials, disciplines, classifyMaterial, isLoading } =
    useArquivosContext();
  const [materialToClassify, setMaterialToClassify] = useState<Material | null>(null);

  const skeletonItems = inboxMaterials.length
    ? inboxMaterials.slice(0, 4).map((m) => ({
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
    <Dashboard.Card
      className="flex-1"
      {...state}
      requestKey="overview-inbox"
      skeleton={<OverviewInboxSkeleton files={skeletonItems} />}
    >
      <Dashboard.Card.Header className="flex-row items-center justify-between">
        <Dashboard.Card.Title>Caixa de entrada</Dashboard.Card.Title>
        <p className="text-xs text-muted-foreground">
          ({inboxMaterials.length} itens pendentes)
        </p>
      </Dashboard.Card.Header>
      <Dashboard.Card.Content className="grid grid-cols-1 gap-5 @lg/card:grid-cols-2">
        {inboxMaterials.length > 0 ? (
          inboxMaterials.slice(0, 4).map((file) => (
            <div key={file.id} className="flex min-w-0 flex-col gap-2">
              <div className="flex items-center gap-2">
                <IconFilesFilled className="text-destructive shrink-0" />
                <div className="flex flex-col min-w-0">
                  <p className="font-medium truncate text-sm" title={file.title}>
                    {file.title}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Recebido em {formatMaterialDate(file.createdAt)}
                  </p>
                </div>
              </div>
              <Button
                className="w-fit"
                size="sm"
                onClick={() => setMaterialToClassify(file)}
              >
                Classificar/vincular <IconExternalLinkFilled className="size-3.5 ml-1" />
              </Button>
            </div>
          ))
        ) : (
          <div className="col-span-full py-6 text-center text-xs text-muted-foreground">
            {isLoading ? "Carregando..." : "Nenhum arquivo pendente de classificação."}
          </div>
        )}
      </Dashboard.Card.Content>

      <ClassifyMaterialDialog
        material={materialToClassify}
        disciplines={disciplines}
        open={Boolean(materialToClassify)}
        onOpenChange={(open) => !open && setMaterialToClassify(null)}
        onClassify={classifyMaterial}
      />
    </Dashboard.Card>
  );
}
