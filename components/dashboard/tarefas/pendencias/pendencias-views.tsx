"use client";

import { Dashboard } from "@/components/dashboard";
import { useState } from "react";

interface PendenciasViewsProps {
  filters: string[];
}

export function PendenciasViews({ filters }: PendenciasViewsProps) {
  const [view, setView] = useState<"list" | "kanban">("list");

  return (
    <div className="flex min-h-0 flex-col gap-5">
      <Dashboard.Tarefas.Pendencias.Search filters={filters} view={view} onViewChange={setView} />
      {view === "list" ? <Dashboard.Tarefas.Pendencias.List /> : <Dashboard.Tarefas.Pendencias.Board />}
    </div>
  );
}
