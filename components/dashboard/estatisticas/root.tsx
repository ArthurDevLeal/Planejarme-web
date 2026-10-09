"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { statisticsPeriods, type StatisticsPeriod } from "./data";
import { buildStatisticsCsv } from "./calculations";

interface StatisticsContextValue {
  periods: StatisticsPeriod[];
  data: StatisticsPeriod | undefined;
  exportError: string | null;
  selectPeriod: (id: string) => void;
  exportReport: () => void;
}

const StatisticsContext = createContext<StatisticsContextValue | null>(null);

export function StatisticsRoot({
  periods = statisticsPeriods,
  children,
}: {
  periods?: StatisticsPeriod[];
  children: ReactNode;
}) {
  const [periodId, setPeriodId] = useState(periods[0]?.id ?? "");
  const [exportError, setExportError] = useState<string | null>(null);
  const data = periods.find((period) => period.id === periodId) ?? periods[0];

  function selectPeriod(id: string) {
    setPeriodId(id);
    setExportError(null);
  }

  function exportReport() {
    if (!data) return;
    try {
      const url = URL.createObjectURL(
        new Blob([buildStatisticsCsv(data)], {
          type: "text/csv;charset=utf-8",
        }),
      );
      const link = document.createElement("a");
      link.href = url;
      link.download = `planejar-me-demonstrativo-${data.id}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      // Release only after the browser has consumed the download navigation.
      setTimeout(() => URL.revokeObjectURL(url), 0);
      setExportError(null);
    } catch {
      setExportError("Não foi possível exportar o relatório neste navegador.");
    }
  }

  return (
    <StatisticsContext.Provider
      value={{ periods, data, exportError, selectPeriod, exportReport }}
    >
      {children}
    </StatisticsContext.Provider>
  );
}

export function useStatistics() {
  const context = useContext(StatisticsContext);
  if (!context) {
    throw new Error(
      "Os componentes de Estatísticas devem estar dentro de Estatisticas.Root.",
    );
  }
  return context;
}
