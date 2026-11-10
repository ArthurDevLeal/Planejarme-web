"use client";

import { SmoothBox } from "@/components/ui/smooth-box";
import type { AsyncCardProps } from "../card-state";
import {
  IndicatorCards,
  PerformanceCard,
  AbsencesCard,
  InsightsCard,
} from "./cards";
import { AveragesCard, DeliveriesCard, EvolutionCard } from "./charts";
import { useStatistics } from "./root";

export function StatisticsContent(state: AsyncCardProps = {}) {
  const { data, exportError, loading, error } = useStatistics();
  const effectiveState: AsyncCardProps = {
    isLoading: state.isLoading ?? loading,
    error: state.error !== undefined ? state.error : error,
    isEmpty: state.isEmpty,
    emptyMessage: state.emptyMessage,
  };

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <p className="min-h-4 text-xs text-muted-foreground">
        {loading ? null : data?.label ?? "Sem períodos disponíveis"}
      </p>
      {exportError && (
        <p role="alert" className="text-sm text-destructive">
          {exportError}
        </p>
      )}
      {data ? (
        <>
          <IndicatorCards data={data} {...effectiveState} />
          <EvolutionCard key={data.id} data={data} {...effectiveState} />
          {/* auto-fit: um gráfico sem dado não aparece e os vizinhos ocupam o espaço. */}
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(22rem,100%),1fr))] items-start gap-5">
            <AveragesCard data={data} {...effectiveState} />
            <AbsencesCard data={data} {...effectiveState} />
            <DeliveriesCard data={data} {...effectiveState} />
          </div>
          <InsightsCard data={data} {...effectiveState} />
          <PerformanceCard data={data} {...effectiveState} />
        </>
      ) : (
        <SmoothBox radius={28} border={0} borderTop="transparent" borderBottom="transparent" fill="var(--card)" innerClassName="p-6">
          <p>Sem dados para análise.</p>
        </SmoothBox>
      )}
    </div>
  );
}
