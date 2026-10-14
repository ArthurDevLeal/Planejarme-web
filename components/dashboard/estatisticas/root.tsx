"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { StatisticsPeriod } from "./data";
import {
  useEstatisticasPage,
  type EstatisticasPageInitialData,
} from "@/hooks/use-estatisticas-page";

export interface StatisticsContextValue {
  periods: StatisticsPeriod[];
  data: StatisticsPeriod | undefined;
  exportError: string | null;
  loading: boolean;
  error: string | null;
  selectPeriod: (id: string) => void;
  exportReport: () => void;
}

const StatisticsContext = createContext<StatisticsContextValue | null>(null);

export interface StatisticsRootProps extends EstatisticasPageInitialData {
  children: ReactNode;
}

export function StatisticsRoot({
  initialData,
  initialError,
  initialDate,
  periods,
  children,
}: StatisticsRootProps) {
  const value = useEstatisticasPage({
    initialData,
    initialError,
    initialDate,
    periods,
  });

  return (
    <StatisticsContext.Provider value={value}>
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
