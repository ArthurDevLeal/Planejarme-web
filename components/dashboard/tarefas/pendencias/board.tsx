import type { AsyncCardProps } from "../../card-state";
import { Dashboard } from "@/components/dashboard";
import type { BoardColumn } from "./board-data";

interface PendenciasBoardProps extends AsyncCardProps {
  columns?: BoardColumn[];
  onAddTask?: (columnId: string) => void;
}

export function PendenciasBoard({
  columns = Dashboard.Tarefas.Pendencias.BoardColumns,
  onAddTask,
  ...state
}: PendenciasBoardProps) {
  return (
    <section
      className="flex flex-col gap-4"
      aria-label="Quadro Kanban de tarefas"
    >
      <div className="min-w-0">
        <div className="card-grid gap-5 items-start">
          {columns.map((column) => (
            <Dashboard.Tarefas.Pendencias.BoardColumn
              {...state}
              key={column.id}
              column={column}
              onAddTask={onAddTask}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
