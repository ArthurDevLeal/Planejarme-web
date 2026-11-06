"use client";

import { Dashboard } from "@/components/dashboard";
import type { AsyncCardProps } from "../../card-state";
import type { BoardColumn, BoardStatus } from "./board-data";
import { BoardDragGhost, useBoardDrag } from "./board-drag";

interface PendenciasBoardProps extends AsyncCardProps {
  columns: BoardColumn[];
  onAddTask: (status: BoardStatus) => void;
  onOpenTask: (id: string) => void;
  onToggleTask: (id: string, completed: boolean) => void;
  onMoveTask: (id: string, status: BoardStatus) => void;
}

export function PendenciasBoard({
  columns,
  onAddTask,
  onOpenTask,
  onToggleTask,
  onMoveTask,
  isLoading,
  error,
}: PendenciasBoardProps) {
  const { drag, ghostRef, startDrag } = useBoardDrag(onMoveTask);

  if (error) return <Dashboard.Card error={error} requestKey="tasks-board" />;

  return (
    <section
      aria-label="Quadro Kanban de tarefas"
      className="grid items-start gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(100%,19rem),1fr))]"
    >
      {columns.map((column) => (
        <Dashboard.Tarefas.Pendencias.BoardColumn
          key={column.id}
          column={column}
          isLoading={isLoading}
          drag={drag}
          onStartDrag={startDrag}
          onAddTask={onAddTask}
          onOpenTask={onOpenTask}
          onToggleTask={onToggleTask}
        />
      ))}
      {drag && <BoardDragGhost drag={drag} ghostRef={ghostRef} />}
    </section>
  );
}
