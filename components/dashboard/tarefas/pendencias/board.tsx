import { Dashboard } from "@/components/dashboard";

export function PendenciasBoard() {
  return (
    <section className="flex flex-col gap-4" aria-label="Quadro Kanban de tarefas">
      <div className="overflow-x-auto pb-2 scrollbar-none">
        <div className="flex flex-row gap-5 overflow-x-auto">
          {Dashboard.Tarefas.Pendencias.BoardColumns.map((column) => (
            <Dashboard.Tarefas.Pendencias.BoardColumn key={column.id} column={column} />
          ))}
        </div>
      </div>
    </section>
  );
}
