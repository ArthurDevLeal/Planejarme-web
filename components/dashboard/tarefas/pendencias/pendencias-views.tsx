"use client";

import type { AsyncCardProps } from "../../card-state";
import { Dashboard } from "@/components/dashboard";
import { useState } from "react";

import type { BoardColumn } from "./board-data";
import type { ListTask } from "./list-data";
import type { Task } from "@/schemas/dashboard/task-schema";

interface PendenciasViewsProps extends AsyncCardProps {
  filters: string[];
  activeFilters?: string[];
  onToggleFilter?: (filter: string) => void;
  onRemoveFilter?: (filter: string) => void;
  search?: string;
  onSearchChange?: (search: string) => void;
  view?: "list" | "kanban";
  onViewChange?: (view: "list" | "kanban") => void;
  sections?: {
    id: ListTask["state"];
    title: string;
    tasks: ListTask[];
  }[];
  columns?: BoardColumn[];
  onToggleTask?: (id: string, completed: boolean) => void;
  onEditTask?: (task: Task) => void;
  onDeleteTask?: (task: Task) => void;
  onAddTaskInColumn?: (columnId: string) => void;
}

export function PendenciasViews({
  filters,
  activeFilters,
  onToggleFilter,
  onRemoveFilter,
  search,
  onSearchChange,
  view: controlledView,
  onViewChange: controlledOnViewChange,
  sections,
  columns,
  onToggleTask,
  onEditTask,
  onDeleteTask,
  onAddTaskInColumn,
  ...state
}: PendenciasViewsProps) {
  const [internalView, setInternalView] = useState<"list" | "kanban">("list");
  const view = controlledView ?? internalView;
  const onViewChange = controlledOnViewChange ?? setInternalView;

  return (
    <div className="flex min-h-0 flex-col gap-5">
      <Dashboard.Tarefas.Pendencias.Search
        filters={filters}
        activeFilters={activeFilters}
        onToggleFilter={onToggleFilter}
        onRemoveFilter={onRemoveFilter}
        search={search}
        onSearchChange={onSearchChange}
        view={view}
        onViewChange={onViewChange}
      />
      {view === "list" ? (
        <Dashboard.Tarefas.Pendencias.List
          {...state}
          sections={sections}
          onToggle={onToggleTask}
          onEdit={onEditTask}
          onDelete={onDeleteTask}
        />
      ) : (
        <Dashboard.Tarefas.Pendencias.Board
          {...state}
          columns={columns}
          onAddTask={onAddTaskInColumn}
        />
      )}
    </div>
  );
}
