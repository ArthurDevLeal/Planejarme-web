"use client";

import type { AsyncCardProps } from "../card-state";
import { DocumentsSkeleton } from "../skeletons/tables";
import { Dashboard } from "@/components/dashboard";
import { filesIn, type DrivePlace } from "@/lib/drive-helpers";
import { useArquivosContext } from "./visao-geral/context";

interface DocumentsCardProps extends AsyncCardProps {
  place: DrivePlace;
  /** Busca e filtros olham todos os arquivos, não só a pasta aberta. */
  searching: boolean;
}

export function DocumentsCard({ place, searching, ...state }: DocumentsCardProps) {
  const { filteredDocuments, documentMaterials } = useArquivosContext();
  const files = searching ? filteredDocuments : filesIn(documentMaterials, place);

  return (
    <Dashboard.Card {...state} requestKey="documents" skeleton={<DocumentsSkeleton />}>
      <Dashboard.Card.Header className="flex-row items-baseline justify-between gap-3">
        <Dashboard.Card.Title>{searching ? "Resultados" : place.kind === "root" ? "Arquivos soltos" : "Arquivos"}</Dashboard.Card.Title>
        <p className="text-xs text-muted-foreground tabular-nums">
          {files.length} {files.length === 1 ? "arquivo" : "arquivos"}
        </p>
      </Dashboard.Card.Header>
      <Dashboard.Card.Content>
        <Dashboard.Arquivos.DocumentsList files={files} searching={searching} />
      </Dashboard.Card.Content>
    </Dashboard.Card>
  );
}
