"use client";

import type { AsyncCardProps } from "../card-state";
import {
  IndicatorCards,
  PerformanceCard,
  AbsencesCard,
  EvolutionCard,
  InsightsCard,
} from "./cards";
import { useStatistics } from "./root";

export function StatisticsContent(state: AsyncCardProps) {
  const { data, exportError } = useStatistics();
  return (
    <div className="flex min-w-0 flex-col gap-5">
      <p className="text-xs text-muted-foreground">
        Dados demonstrativos · {data?.label ?? "Sem períodos disponíveis"}
      </p>
      {exportError && (
        <p role="alert" className="text-sm text-destructive">
          {exportError}
        </p>
      )}
      {data ? (
        <>
          <IndicatorCards data={data} {...state} />
          <PerformanceCard data={data} {...state} />
          <div className="grid grid-cols-1 items-start gap-5 @min-[56rem]/dashboard:grid-cols-2">
            <AbsencesCard data={data} {...state} />
            <EvolutionCard key={data.id} data={data} {...state} />
          </div>
          <InsightsCard data={data} {...state} />
        </>
      ) : (
        <p className="rounded-3xl bg-card p-6">Sem dados para análise.</p>
      )}
    </div>
  );
}
