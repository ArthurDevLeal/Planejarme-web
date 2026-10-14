import type { AsyncCardProps } from "../../card-state";
import { ListTaskSkeleton } from "../../skeletons/tasks";
import { Dashboard } from "@/components/dashboard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { IconEditFilled, IconTrashFilled } from "@tabler/icons-react";
import type { ListTask } from "./list-data";

import type { Task } from "@/schemas/dashboard/task-schema";

interface ListTaskCardProps extends AsyncCardProps {
  task: ListTask;
  onToggle?: (id: string, completed: boolean) => void;
  onEdit?: (task: Task) => void;
  onDelete?: (task: Task) => void;
}

export function ListTaskCard({
  task,
  onToggle,
  onEdit,
  onDelete,
  ...state
}: ListTaskCardProps) {
  const isCompleted = task.state === "completed";

  return (
    <Dashboard.Card
      className="bg-primary text-primary-foreground"
      {...state}
      requestKey="tasks-list"
      skeleton={<ListTaskSkeleton task={task} />}
    >
      <Dashboard.Card.Content className="flex flex-col items-stretch gap-4 @2xl/card:flex-row @2xl/card:items-center @2xl/card:justify-between">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-4">
          <Checkbox
            checked={isCompleted}
            aria-label={`${isCompleted ? "Tarefa concluída" : "Marcar tarefa como concluída"}: ${task.title}`}
            onCheckedChange={() => onToggle?.(task.id, !isCompleted)}
          />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <p
              className={`text-sm font-medium ${isCompleted ? "text-primary-foreground/80 line-through" : ""}`}
            >
              {task.title}
            </p>
            {task.attachmentCount ? (
              <p className="text-xs text-primary-foreground/80">
                {task.attachmentCount}{" "}
                {task.attachmentCount === 1 ? "anexo" : "anexos"}
              </p>
            ) : null}
          </div>

          <div className="flex min-w-0 basis-full flex-wrap items-center gap-2 @2xl/card:basis-auto">
            <span className="mr-1 text-xs text-primary-foreground/80">
              {task.discipline}
            </span>
            <Badge variant={"outline"}>{task.priority}</Badge>
            <Badge variant={"outline"}>{task.dueDate}</Badge>
          </div>
        </div>
        <div className="flex shrink-0 items-center justify-end gap-1">
          <Button
            variant={"secondary"}
            size="icon-sm"
            aria-label={`Editar ${task.title}`}
            onClick={() => task.raw && onEdit?.(task.raw)}
          >
            <IconEditFilled />
          </Button>
          <Button
            variant={"secondary"}
            size="icon-sm"
            aria-label={`Excluir ${task.title}`}
            onClick={() => task.raw && onDelete?.(task.raw)}
          >
            <IconTrashFilled />
          </Button>
        </div>
      </Dashboard.Card.Content>
    </Dashboard.Card>
  );
}
