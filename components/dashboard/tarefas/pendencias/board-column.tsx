import type { AsyncCardProps } from "../../card-state";
import { BoardColumnSkeleton } from "../../skeletons/tasks";
import { Dashboard } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import { IconPlus } from "@tabler/icons-react";
import type { BoardColumn } from "./board-data";

interface BoardColumnProps extends AsyncCardProps {
  column: BoardColumn;
  onAddTask?: (columnId: string) => void;
}

export function BoardColumnView({ column, onAddTask, ...state }: BoardColumnProps) {
  return (
    <Dashboard.Card
      role="region"
      className="min-h-80 min-w-0 w-full "
      aria-label={column.title}
      aria-labelledby={`column-${column.id}`}
      {...state}
      requestKey="tasks-board"
      skeleton={<BoardColumnSkeleton column={column} />}
    >
      <Dashboard.Card.Header className="flex-row items-center justify-between gap-2">
        <Dashboard.Card.Title id={`column-${column.id}`}>
          {column.title} ({column.tasks.length})
        </Dashboard.Card.Title>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={`Adicionar tarefa em ${column.title}`}
          onClick={() => onAddTask?.(column.id)}
        >
          <IconPlus />
        </Button>
      </Dashboard.Card.Header>

      <Dashboard.Card.Content className="flex flex-col gap-5">
        {column.tasks.map((task) => (
          <Dashboard.Tarefas.Pendencias.TaskCard key={task.id} task={task} />
        ))}
        {column.tasks.length === 0 && (
          <p className="rounded-2xl border border-dashed border-border px-4 py-8 text-center text-xs text-muted-foreground">
            Nenhuma tarefa nesta etapa.
          </p>
        )}
      </Dashboard.Card.Content>
    </Dashboard.Card>
  );
}
