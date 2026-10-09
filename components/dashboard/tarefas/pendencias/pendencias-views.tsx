"use client";

import type { AsyncCardProps } from "../../card-state";
import { Dashboard } from "@/components/dashboard";
import { useState } from "react";

interface PendenciasViewsProps extends AsyncCardProps {
  filters: string[];
}

export function PendenciasViews({ filters, ...state }: PendenciasViewsProps) {
  const [view, setView] = useState<"list" | "kanban">("list");

  return (
    <div className="flex min-h-0 flex-col gap-5">
      <Dashboard.Tarefas.Pendencias.Search
        filters={filters}
        view={view}
        onViewChange={setView}
      />
      {view === "list" ? (
        <Dashboard.Tarefas.Pendencias.List {...state} />
      ) : (
        <Dashboard.Tarefas.Pendencias.Board {...state} />
      )}
    </div>
  );
}
