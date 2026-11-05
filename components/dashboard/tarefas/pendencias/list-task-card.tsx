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
      flat
      className="py-4 sm:py-4 xl:px-5"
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
              className={`text-sm font-semibold ${isCompleted ? "text-muted-foreground line-through" : ""}`}
            >
              {task.title}
            </p>
            {task.attachmentCount ? (
              <p className="text-xs text-muted-foreground">
                {task.attachmentCount}{" "}
                {task.attachmentCount === 1 ? "anexo" : "anexos"}
              </p>
            ) : null}
          </div>

          <div className="flex min-w-0 basis-full flex-wrap items-center gap-2 @2xl/card:basis-auto">
            <span className="mr-1 text-xs font-medium text-muted-foreground">
              {task.discipline}
            </span>
            <Badge variant={"outline"} className={task.priority === "Urgente" ? "bg-destructive/12 text-[#C62F35]" : task.priority === "Alta" ? "bg-[#F08A00]/14 text-[#9A5300]" : undefined}>{task.priority}</Badge>
            <Badge variant={"outline"} className={task.state === "overdue" ? "bg-destructive/12 text-[#C62F35]" : undefined}>{task.dueDate}</Badge>
          </div>
        </div>
        <div className="flex shrink-0 items-center justify-end gap-1">
          <Button
            variant={"ghost"}
            size="icon-sm"
            className="text-muted-foreground"
            aria-label={`Editar ${task.title}`}
            onClick={() => task.raw && onEdit?.(task.raw)}
          >
            <IconEditFilled />
          </Button>
          <Button
            variant={"ghost"}
            size="icon-sm"
            className="text-muted-foreground hover:text-destructive"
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
