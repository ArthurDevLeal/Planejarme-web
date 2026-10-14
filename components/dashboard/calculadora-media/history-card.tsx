"use client";

import type { AsyncCardProps } from "../card-state";
import { EvaluationsSkeleton } from "../skeletons/tables";
import { Dashboard } from "@/components/dashboard";
import { useCalculadoraMedia } from "./context";

export function HistoryCard(state: AsyncCardProps = {}) {
  const calc = useCalculadoraMedia();
  const totalWeightPercent = calc?.totalWeightPercent ?? 100;

  return (
    <Dashboard.Card
      className="min-w-0 w-full"
      {...state}
      isLoading={state.isLoading ?? calc?.isLoading}
      error={state.error !== undefined ? state.error : calc?.error}
      requestKey="evaluations"
      skeleton={<EvaluationsSkeleton />}
    >
      <Dashboard.Card.Header className="flex-row items-center justify-between">
        <Dashboard.Card.Title>Histórico de alteração</Dashboard.Card.Title>
        <p className="text-xs text-muted-foreground">
          Pesos cadastrados:{" "}
          <span className="text-foreground">
            {totalWeightPercent.toFixed(0)}%
          </span>
        </p>
      </Dashboard.Card.Header>
      <Dashboard.Card.Content>
        <Dashboard.CalculadoraMedia.Table />
      </Dashboard.Card.Content>
    </Dashboard.Card>
  );
}
