"use client";

import { useState, type DragEvent } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { SmoothBox } from "@/components/ui/smooth-box";
import { cn } from "@/lib/utils";
import {
  IconCircleCheckFilled,
  IconClockFilled,
  IconPaperclip,
  IconSparkles,
  IconStarFilled,
} from "@tabler/icons-react";
import { COLUMN_THEME, type BoardColumn, type BoardColumnId, type BoardStatus, type BoardTask } from "./board-data";

const COLUMN_ICON: Record<BoardColumnId, typeof IconStarFilled> = {
  todo: IconStarFilled,
  doing: IconClockFilled,
  done: IconCircleCheckFilled,
};

interface TaskActions {
  onOpenTask: (id: string) => void;
  onToggleTask: (id: string, completed: boolean) => void;
}

function TaskRow({ task, onOpenTask, onToggleTask }: TaskActions & { task: BoardTask }) {
  return (
    <li
      draggable={!task.syncing}
      onDragStart={(event) => {
        event.dataTransfer.setData("text/plain", task.id);
        event.dataTransfer.effectAllowed = "move";
      }}
      className="relative -mx-2 flex animate-content-enter items-start gap-3 rounded-2xl px-2 py-2 transition-colors hover:bg-foreground/[0.05] has-[button:focus-visible]:bg-foreground/[0.05]"
    >
      <Checkbox
        checked={task.completed}
        disabled={task.syncing}
        onCheckedChange={(checked) => onToggleTask(task.id, checked)}
        aria-label={task.completed ? `Reabrir ${task.title}` : `Concluir ${task.title}`}
        className="z-10 mt-px size-6 rounded-full border-2 border-foreground bg-transparent data-checked:border-foreground! data-checked:bg-foreground! data-checked:text-background dark:bg-transparent"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <button
          type="button"
          disabled={task.syncing}
          onClick={() => onOpenTask(task.id)}
          className={cn(
            "text-left text-sm leading-6 font-medium outline-none after:absolute after:inset-0 after:rounded-2xl enabled:cursor-pointer",
            task.completed && "text-muted-foreground",
          )}
        >
          {task.title}
        </button>
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
          <span className={cn(task.dueState === "late" && "font-semibold text-destructive")}>{task.dueDate}</span>
          <span aria-hidden="true">·</span>
          <span>{task.discipline}</span>
          {task.attachments > 0 && (
            <span className="inline-flex items-center gap-0.5">
              <IconPaperclip className="size-3.5" aria-hidden="true" />
              {task.attachments}
              <span className="sr-only">{task.attachments === 1 ? "anexo" : "anexos"}</span>
            </span>
          )}
          {task.priority === "Alta" && !task.completed && (
            <span className="inline-flex items-center gap-1 rounded-md bg-foreground px-1.5 py-0.5 text-[11px] font-medium text-background">
              <IconSparkles className="size-3" aria-hidden="true" />
              Alta
            </span>
          )}
        </p>
      </div>
    </li>
  );
}

interface BoardColumnProps extends TaskActions {
  column: BoardColumn;
  isLoading?: boolean;
  onAddTask: (status: BoardStatus) => void;
  onMoveTask: (id: string, status: BoardStatus) => void;
}

export function BoardColumnView({ column, isLoading, onAddTask, onOpenTask, onToggleTask, onMoveTask }: BoardColumnProps) {
  const [isDropTarget, setIsDropTarget] = useState(false);
  const theme = COLUMN_THEME[column.id];
  const Icon = COLUMN_ICON[column.id];
  const count = column.tasks.length;

  function handleDrop(event: DragEvent) {
    event.preventDefault();
    setIsDropTarget(false);
    const id = event.dataTransfer.getData("text/plain");
    if (id) onMoveTask(id, column.status);
  }

  return (
    <SmoothBox
      role="region"
      aria-labelledby={`column-${column.id}`}
      radius={36}
      lift
      fill={theme.rim}
      className="min-w-0"
      innerClassName="flex flex-col p-2.5"
      onDragOver={(event) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = "move";
        setIsDropTarget(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsDropTarget(false);
      }}
      onDrop={handleDrop}
    >
      <div
        className="flex h-28 items-start justify-between gap-2 rounded-t-[28px] bg-cover px-5 pt-4 text-white"
        style={{ backgroundImage: theme.cover }}
      >
        <p className="pt-1 text-sm font-medium [text-shadow:0_1px_6px_rgb(0_0_0/0.3)]">
          {count} {count === 1 ? "tarefa" : "tarefas"}
        </p>
        <div className="flex shrink-0 items-center gap-1.5 text-xs font-medium">
          {column.nextDue && (
            <span className="rounded-lg bg-white/25 px-2.5 py-1.5 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.3)] backdrop-blur-sm [text-shadow:0_1px_3px_rgb(0_0_0/0.35)]">
              Próxima: {column.nextDue}
            </span>
          )}
          {column.lateCount > 0 && (
            <span className="rounded-lg bg-[#1D1D1F] px-2.5 py-1.5">
              {column.lateCount} {column.lateCount === 1 ? "atrasada" : "atrasadas"}
            </span>
          )}
        </div>
      </div>

      <SmoothBox
        radius={28}
        border={0}
        borderTop="transparent"
        borderBottom="transparent"
        fill={theme.paper}
        className="-mt-12 min-w-0"
        innerClassName={cn(
          "flex min-h-72 flex-col gap-3 px-5 pt-6 pb-5 transition-shadow",
          isDropTarget && "shadow-[inset_0_0_0_2px_rgb(11_21_48/0.35)]",
        )}
      >
        <h2 id={`column-${column.id}`} className="flex items-center gap-2 text-lg">
          Tarefas
          <Icon className="size-[18px]" aria-hidden="true" />
          <span className="font-bold">{column.title}</span>
        </h2>

        {isLoading ? (
          <div role="status" aria-label="Carregando tarefas" className="flex flex-col gap-4 py-2">
            <Skeleton className="h-10" />
            <Skeleton className="h-10" />
            <Skeleton className="h-10" />
          </div>
        ) : count > 0 ? (
          <ul className="flex flex-col gap-0.5">
            {column.tasks.map((task) => (
              <TaskRow key={task.id} task={task} onOpenTask={onOpenTask} onToggleTask={onToggleTask} />
            ))}
          </ul>
        ) : (
          <p className="py-6 text-sm text-muted-foreground">
            {column.id === "done" ? "As tarefas concluídas aparecem aqui." : "Nada por aqui. Arraste uma tarefa ou adicione uma nova."}
          </p>
        )}

        {column.id !== "done" && (
          <Button
            variant="secondary"
            onClick={() => onAddTask(column.status)}
            className="mt-auto self-end text-foreground shadow-none hover:brightness-95"
            style={{ background: theme.button }}
          >
            Adicionar tarefa
          </Button>
        )}
      </SmoothBox>
    </SmoothBox>
  );
}
