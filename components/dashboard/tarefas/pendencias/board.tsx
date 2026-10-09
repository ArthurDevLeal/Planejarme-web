import type { AsyncCardProps } from "../../card-state";
import { Dashboard } from "@/components/dashboard";

export function PendenciasBoard(state: AsyncCardProps) {
  return (
    <section
      className="flex flex-col gap-4"
      aria-label="Quadro Kanban de tarefas"
    >
      <div className="min-w-0">
        <div className="card-grid gap-5 items-start">
          {Dashboard.Tarefas.Pendencias.BoardColumns.map((column) => (
            <Dashboard.Tarefas.Pendencias.BoardColumn
              {...state}
              key={column.id}
              column={column}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
