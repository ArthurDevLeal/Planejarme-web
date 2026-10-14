import type { AsyncCardProps } from "../../card-state";
import { ListSectionSkeleton } from "../../skeletons/tasks";
import { Dashboard } from "@/components/dashboard";
import {
  IconAlertOctagon,
  IconCircleCheck,
  IconClock,
} from "@tabler/icons-react";
import type { ReactNode } from "react";
import type { ListTask } from "./list-data";

const sectionIcons: Record<ListTask["state"], ReactNode> = {
  overdue: (
    <IconAlertOctagon className="size-5 text-destructive" aria-hidden="true" />
  ),
  upcoming: <IconClock className="size-5 text-orange-500" aria-hidden="true" />,
  completed: (
    <IconCircleCheck className="size-5 text-affirmative" aria-hidden="true" />
  ),
};

import type { Task } from "@/schemas/dashboard/task-schema";

interface ListSectionProps extends AsyncCardProps {
  id: ListTask["state"];
  title: string;
  tasks: ListTask[];
  onToggle?: (id: string, completed: boolean) => void;
  onEdit?: (task: Task) => void;
  onDelete?: (task: Task) => void;
}

export function ListSection({
  id,
  title,
  tasks,
  onToggle,
  onEdit,
  onDelete,
  ...state
}: ListSectionProps) {
  return (
    <Dashboard.Card
      {...state}
      requestKey="tasks-list"
      skeleton={<ListSectionSkeleton title={title} tasks={tasks} />}
    >
      <Dashboard.Card.Header className="flex-row items-center gap-2">
        {sectionIcons[id]}
        <Dashboard.Card.Title>
          {title} ({tasks.length})
        </Dashboard.Card.Title>
      </Dashboard.Card.Header>
      <Dashboard.Card.Content className="grid grid-cols-1 gap-5 @4xl/card:grid-cols-2">
        {tasks.map((task) => (
          <Dashboard.Tarefas.Pendencias.ListTaskCard
            key={task.id}
            task={task}
            onToggle={onToggle}
            onEdit={onEdit}
            onDelete={onDelete}
            {...state}
          />
        ))}
        {tasks.length === 0 && (
          <p className="col-span-full rounded-2xl border border-dashed border-border px-4 py-6 text-center text-xs text-muted-foreground">
            Nenhuma tarefa nesta etapa.
          </p>
        )}
      </Dashboard.Card.Content>
    </Dashboard.Card>
  );
}
