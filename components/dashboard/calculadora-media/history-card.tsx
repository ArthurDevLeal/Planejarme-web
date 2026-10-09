import type { AsyncCardProps } from "../card-state";
import { EvaluationsSkeleton } from "../skeletons/tables";
import { Dashboard } from "@/components/dashboard";

export function HistoryCard(state: AsyncCardProps) {
  return (
    <Dashboard.Card
      className="min-w-0 w-full"
      {...state}
      requestKey="evaluations"
      skeleton={<EvaluationsSkeleton />}
    >
      <Dashboard.Card.Header className="flex-row items-center justify-between">
        <Dashboard.Card.Title>Histórico de alteração</Dashboard.Card.Title>
        <p className="text-xs text-muted-foreground">
          Pesos cadastrados: <span className="text-foreground">100%</span>
        </p>
      </Dashboard.Card.Header>
      <Dashboard.Card.Content>
        <Dashboard.CalculadoraMedia.Table />
      </Dashboard.Card.Content>
    </Dashboard.Card>
  );
}
