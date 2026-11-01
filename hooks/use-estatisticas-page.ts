"use client";

import { useState, useMemo } from "react";
import { useUserDashboard } from "@/hooks/use-user";
import { buildStatisticsPeriodFromDashboard } from "@/lib/statistics-helpers";
import { buildStatisticsCsv } from "@/components/dashboard/estatisticas/calculations";
import {
  statisticsPeriods,
  type StatisticsPeriod,
} from "@/components/dashboard/estatisticas/data";
import type { Dashboard } from "@/schemas/dashboard/dashboard-schema";

export interface EstatisticasPageInitialData {
  initialData?: Dashboard;
  initialError?: string;
  initialDate?: string;
  periods?: StatisticsPeriod[];
}

export function useEstatisticasPage({
  initialData,
  initialError,
  periods: staticPeriods,
}: EstatisticasPageInitialData = {}) {
  const defaultSemesterId =
    initialData?.currentSemesterId ??
    initialData?.semesters?.[0]?.id ??
    staticPeriods?.[0]?.id ??
    "current";

  const [periodId, setPeriodId] = useState(defaultSemesterId);
  const [exportError, setExportError] = useState<string | null>(null);

  const userId = initialData?.user?.id ?? "me";
  const { dashboard, isLoading, error } = useUserDashboard(
    userId,
    initialData,
    periodId !== "current" ? periodId : undefined,
  );

  const dashboardSemesters = dashboard?.semesters;
  const initialSemesters = initialData?.semesters;

  const periods = useMemo<StatisticsPeriod[]>(() => {
    if (staticPeriods && staticPeriods.length > 0) {
      return staticPeriods;
    }

    const rawSemesters =
      dashboardSemesters && dashboardSemesters.length > 0
        ? dashboardSemesters
        : initialSemesters ?? [];

    if (rawSemesters.length > 0) {
      return rawSemesters.map((s) => ({
        id: s.id,
        label: s.isCurrent ? `Semestre Atual (${s.name})` : `Semestre ${s.name}`,
        subjects: [],
        deliveries: {
          onTime: 0,
          late: 0,
          previousWeek: { onTime: 0, late: 0 },
          currentWeek: { onTime: 0, late: 0 },
        },
      }));
    }

    return statisticsPeriods;
  }, [staticPeriods, dashboardSemesters, initialSemesters]);

  const data = useMemo<StatisticsPeriod | undefined>(() => {
    if (staticPeriods && staticPeriods.length > 0) {
      return staticPeriods.find((p) => p.id === periodId) ?? staticPeriods[0];
    }

    const currentDashboard = dashboard ?? initialData;
    if (currentDashboard) {
      const selectedPeriodMeta = periods.find((p) => p.id === periodId);
      return buildStatisticsPeriodFromDashboard(
        currentDashboard,
        periodId,
        selectedPeriodMeta?.label,
      );
    }

    return statisticsPeriods[0];
  }, [staticPeriods, periodId, dashboard, initialData, periods]);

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
      link.download = `planejar-me-relatorio-${data.id}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 0);
      setExportError(null);
    } catch {
      setExportError("Não foi possível exportar o relatório neste navegador.");
    }
  }

  return {
    periods,
    data,
    exportError,
    loading: isLoading,
    error: error ? error.message : initialError ?? null,
    selectPeriod,
    exportReport,
  };
}
