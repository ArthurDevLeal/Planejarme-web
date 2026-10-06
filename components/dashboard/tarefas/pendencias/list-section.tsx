import { Dashboard } from "@/components/dashboard";
import { IconAlertOctagon, IconCircleCheck, IconClock } from "@tabler/icons-react";
import type { ReactNode } from "react";
import type { ListTask } from "./list-data";

const sectionIcons: Record<ListTask["state"], ReactNode> = {
  overdue: <IconAlertOctagon className="size-5 text-destructive" aria-hidden="true" />,
  upcoming: <IconClock className="size-5 text-orange-500" aria-hidden="true" />,
  completed: <IconCircleCheck className="size-5 text-affirmative" aria-hidden="true" />,
};

interface ListSectionProps {
  id: ListTask["state"];
  title: string;
  tasks: ListTask[];
}

export function ListSection({ id, title, tasks }: ListSectionProps) {
  return (
    <Dashboard.Card>
      <Dashboard.Card.Header className="flex-row items-center gap-2">
        {sectionIcons[id]}
        <Dashboard.Card.Title>
          {title} ({tasks.length})
        </Dashboard.Card.Title>
      </Dashboard.Card.Header>
      <Dashboard.Card.Content className="grid grid-cols-2 gap-5">
        {tasks.map((task) => (
          <Dashboard.Tarefas.Pendencias.ListTaskCard key={task.id} task={task} />
        ))}
      </Dashboard.Card.Content>
    </Dashboard.Card>
  );
}
