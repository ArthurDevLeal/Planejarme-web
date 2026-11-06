"use client";

import { useState, useMemo } from "react";
import { useUserDashboard } from "@/hooks/use-user-dashboard";
import { buildStatisticsPeriodFromDashboard } from "@/lib/statistics-helpers";
import { buildStatisticsCsv } from "@/components/dashboard/estatisticas/calculations";
import {
  statisticsPeriods,
  type StatisticsPeriod,
} from "@/components/dashboard/estatisticas/data";

export interface EstatisticasPageInitialData {
  periods?: StatisticsPeriod[];
}

export function useEstatisticasPage({
  periods: staticPeriods,
}: EstatisticasPageInitialData = {}) {
  // Sem escolha, usa a mesma chave do resto do painel: o semestre atual já vem no cache.
  const [selectedPeriodId, setPeriodId] = useState<string>();
  const [exportError, setExportError] = useState<string | null>(null);

  const { dashboard, isLoading, error } = useUserDashboard({ include: ["schedules", "evaluations"], tasks: true, semesterId: selectedPeriodId });
  const periodId =
    selectedPeriodId ??
    dashboard?.currentSemesterId ??
    dashboard?.semesters?.[0]?.id ??
    staticPeriods?.[0]?.id ??
    "current";

  const dashboardSemesters = dashboard?.semesters;

  const periods = useMemo<StatisticsPeriod[]>(() => {
    if (staticPeriods && staticPeriods.length > 0) {
      return staticPeriods;
    }

    const rawSemesters = dashboardSemesters ?? [];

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
  }, [staticPeriods, dashboardSemesters]);

  const data = useMemo<StatisticsPeriod | undefined>(() => {
    if (staticPeriods && staticPeriods.length > 0) {
      return staticPeriods.find((p) => p.id === periodId) ?? staticPeriods[0];
    }

    const currentDashboard = dashboard;
    if (currentDashboard) {
      const selectedPeriodMeta = periods.find((p) => p.id === periodId);
      return buildStatisticsPeriodFromDashboard(
        currentDashboard,
        periodId,
        selectedPeriodMeta?.label,
      );
    }

    return statisticsPeriods[0];
  }, [staticPeriods, periodId, dashboard, periods]);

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
    error: error ? error.message : null,
    selectPeriod,
    exportReport,
  };
}
