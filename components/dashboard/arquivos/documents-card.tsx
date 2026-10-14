"use client";

import type { AsyncCardProps } from "../card-state";
import { DocumentsSkeleton } from "../skeletons/tables";
import { Dashboard } from "@/components/dashboard";
import { DisciplineSelect } from "./discipline-select";

export interface DocumentsCardProps extends AsyncCardProps {
  showDisciplineFilter?: boolean;
}

export function DocumentsCard({
  showDisciplineFilter = true,
  ...state
}: DocumentsCardProps) {
  return (
    <Dashboard.Card
      {...state}
      requestKey="documents"
      skeleton={<DocumentsSkeleton />}
    >
      <Dashboard.Card.Header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Dashboard.Card.Title>Documentos e PDFs guardados</Dashboard.Card.Title>
          <Dashboard.Card.Description>
            Consulte arquivos por disciplina ou visualize todo o semestre
          </Dashboard.Card.Description>
        </div>

        {showDisciplineFilter && <DisciplineSelect />}
      </Dashboard.Card.Header>
      <Dashboard.Card.Content>
        <Dashboard.Arquivos.DocumentsTable />
      </Dashboard.Card.Content>
    </Dashboard.Card>
  );
}

