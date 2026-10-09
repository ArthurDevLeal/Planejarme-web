import type { AsyncCardProps } from "../card-state";
import { DocumentsSkeleton } from "../skeletons/tables";
import { Dashboard } from "@/components/dashboard";

export function DocumentsCard(state: AsyncCardProps) {
  return (
    <Dashboard.Card
      {...state}
      requestKey="documents"
      skeleton={<DocumentsSkeleton />}
    >
      <Dashboard.Card.Header>
        <Dashboard.Card.Title>Documentos e PDFs guardados</Dashboard.Card.Title>
      </Dashboard.Card.Header>
      <Dashboard.Card.Content>
        <Dashboard.Arquivos.DocumentsTable />
      </Dashboard.Card.Content>
    </Dashboard.Card>
  );
}
