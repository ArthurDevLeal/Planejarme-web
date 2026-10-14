import type { AsyncCardProps } from "../../card-state";
import { Dashboard } from "@/components/dashboard";
import type { ListTask } from "./list-data";
import type { Task } from "@/schemas/dashboard/task-schema";

interface PendenciasListProps extends AsyncCardProps {
  sections?: {
    id: ListTask["state"];
    title: string;
    tasks: ListTask[];
  }[];
  onToggle?: (id: string, completed: boolean) => void;
  onEdit?: (task: Task) => void;
  onDelete?: (task: Task) => void;
}

export function PendenciasList({
  sections = Dashboard.Tarefas.Pendencias.ListSections,
  onToggle,
  onEdit,
  onDelete,
  ...state
}: PendenciasListProps) {
  return (
    <div className="flex flex-col gap-5" aria-label="Lista de pendências">
      {sections.map((section) => (
        <Dashboard.Tarefas.Pendencias.ListSection
          {...state}
          key={section.id}
          {...section}
          onToggle={onToggle}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
