import { Badge } from "@/components/ui/badge";
import { IconCalendar, IconPaperclip } from "@tabler/icons-react";
import { Dashboard } from "../..";
import type { BoardTask } from "./board-data";

interface TaskCardProps {
  task: BoardTask;
}

export function TaskCard({ task }: TaskCardProps) {
  return (
    <Dashboard.Card role="article" className="bg-primary text-primary-foreground">
      <Dashboard.Card.Header>
        <Dashboard.Card.Title>{task.title}</Dashboard.Card.Title>
        <Dashboard.Card.Description className="text-primary-foreground/80">
          {task.description}
        </Dashboard.Card.Description>
      </Dashboard.Card.Header>

      <Dashboard.Card.Content>
        <span className={`flex min-w-0 items-center gap-1.5 text-xs `}>
          <IconCalendar className="size-5 shrink-0" aria-hidden="true" />
          <span>{task.dueDate}</span>
        </span>
      </Dashboard.Card.Content>
      <Dashboard.Card.Footer>
        {task.attachments ? (
          <div className="flex items-center text-xs text-primary-foreground/80">
            <IconPaperclip className="size-3" aria-hidden="true" />
            {task.attachments} {task.attachments === 1 ? "anexo" : "anexos"}
          </div>
        ) : null}
        <div className="flex items-start justify-between gap-3 ">
          <Badge variant={"outline"}>{task.priority}</Badge>
          <span className="text-xs font-medium text-primary-foreground/80">{task.discipline}</span>
        </div>
      </Dashboard.Card.Footer>
    </Dashboard.Card>
  );
}
