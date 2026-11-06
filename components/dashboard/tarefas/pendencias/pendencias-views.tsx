"use client";

import { Dashboard } from "@/components/dashboard";
import type { ComponentProps } from "react";
import type { AsyncCardProps } from "../../card-state";
import type { PendenciasBoard } from "./board";
import type { TarefasSearch } from "./tarefas-search";

type PendenciasViewsProps = AsyncCardProps & {
  search: ComponentProps<typeof TarefasSearch>;
  board: Omit<ComponentProps<typeof PendenciasBoard>, keyof AsyncCardProps>;
};

export function PendenciasViews({ search, board, ...state }: PendenciasViewsProps) {
  return (
    <div className="flex min-h-0 flex-col gap-5">
      <Dashboard.Tarefas.Pendencias.Search {...search} />
      <Dashboard.Tarefas.Pendencias.Board {...state} {...board} />
    </div>
  );
}
