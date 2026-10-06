import { Dashboard } from "@/components/dashboard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { IconEditFilled, IconTrashFilled } from "@tabler/icons-react";
import type { ListTask } from "./list-data";

interface ListTaskCardProps {
  task: ListTask;
}

export function ListTaskCard({ task }: ListTaskCardProps) {
  const isCompleted = task.state === "completed";

  return (
    <Dashboard.Card className="bg-primary text-primary-foreground">
      <Dashboard.Card.Content className="flex justify-between flex-row items-center gap-4">
        <div className="flex items-center gap-4">
          <Checkbox
            checked={isCompleted}
            aria-label={`${isCompleted ? "Tarefa concluída" : "Marcar tarefa como concluída"}: ${task.title}`}
            disabled={isCompleted}
          />
          <div className="flex min-w-0 flex-col gap-1">
            <p
              className={`text-sm font-medium ${isCompleted ? "text-primary-foreground/80 line-through" : ""}`}
            >
              {task.title}
            </p>
            {task.attachmentCount ? (
              <p className="text-xs text-primary-foreground/80">
                {task.attachmentCount} {task.attachmentCount === 1 ? "anexo" : "anexos"}
              </p>
            ) : null}
          </div>

          <div className="flex f">
            <span className="mr-1 text-xs text-primary-foreground/80">{task.discipline}</span>
            <Badge variant={"outline"}>{task.priority}</Badge>
            <Badge variant={"outline"}>{task.dueDate}</Badge>
          </div>
        </div>
        <div className="flex items-center gap-1 lg:justify-end">
          <Button variant={"secondary"} size="icon-sm" aria-label={`Editar ${task.title}`}>
            <IconEditFilled />
          </Button>
          <Button variant={"secondary"} size="icon-sm" aria-label={`Excluir ${task.title}`}>
            <IconTrashFilled />
          </Button>
        </div>
      </Dashboard.Card.Content>
    </Dashboard.Card>
  );
}
