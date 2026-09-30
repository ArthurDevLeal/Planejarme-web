import { Dashboard } from "@/components/dashboard";

export function DocumentsCard() {
  return (
    <Dashboard.Card>
      <Dashboard.Card.Header>
        <Dashboard.Card.Title>Documentos e PDFs guardados</Dashboard.Card.Title>
      </Dashboard.Card.Header>
      <Dashboard.Card.Content>
        <Dashboard.Arquivos.VisaoGeral.Table />
      </Dashboard.Card.Content>
    </Dashboard.Card>
  );
}
