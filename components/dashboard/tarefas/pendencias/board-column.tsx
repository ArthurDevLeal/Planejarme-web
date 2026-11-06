"use client";

import type { PointerEvent } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { SkyShader } from "@/components/ui/sky-shader";
import { SmoothBox } from "@/components/ui/smooth-box";
import { cn } from "@/lib/utils";
import {
  IconCircleCheckFilled,
  IconClockFilled,
  IconPaperclip,
  IconSparkles,
  IconStarFilled,
} from "@tabler/icons-react";
import type { BoardColumn, BoardColumnId, BoardStatus, BoardTask } from "./board-data";
import { BoardDropZone, type BoardDragState } from "./board-drag";

const COLUMN_ICON: Record<BoardColumnId, typeof IconStarFilled> = {
  todo: IconStarFilled,
  doing: IconClockFilled,
  done: IconCircleCheckFilled,
};

interface TaskActions {
  onOpenTask: (id: string) => void;
  onToggleTask: (id: string, completed: boolean) => void;
}

function TaskRow({
  task,
  lifted,
  onStartDrag,
  onOpenTask,
  onToggleTask,
}: TaskActions & { task: BoardTask; lifted: boolean; onStartDrag: BoardColumnProps["onStartDrag"] }) {
  return (
    <li
      onPointerDown={(event) => onStartDrag(event, task)}
      className={cn(
        "relative -mx-2 flex touch-pan-y animate-content-enter items-start gap-3 rounded-2xl px-2 py-2 transition-colors select-none hover:bg-muted has-[button:focus-visible]:bg-muted",
        lifted && "opacity-25",
      )}
    >
      <Checkbox
        checked={task.completed}
        disabled={task.syncing}
        onCheckedChange={(checked) => onToggleTask(task.id, checked)}
        aria-label={task.completed ? `Reabrir ${task.title}` : `Concluir ${task.title}`}
        className="z-10 mt-px size-6 rounded-full border-2"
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
            <span className="inline-flex items-center gap-1 rounded-md bg-accent px-1.5 py-0.5 text-[11px] font-medium text-accent-foreground">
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
  drag: BoardDragState | null;
  onAddTask: (status: BoardStatus) => void;
  onStartDrag: (event: PointerEvent<HTMLElement>, task: BoardTask) => void;
}

export function BoardColumnView({ column, isLoading, drag, onAddTask, onStartDrag, onOpenTask, onToggleTask }: BoardColumnProps) {
  const Icon = COLUMN_ICON[column.id];
  const count = column.tasks.length;

  const showDropZone = drag !== null && !column.tasks.some((task) => task.id === drag.task.id);

  return (
    <SmoothBox
      role="region"
      aria-labelledby={`column-${column.id}`}
      radius={36}
      lift
      className="min-w-0"
      innerClassName="flex flex-col p-2.5"
      data-column-status={column.status}
    >
      <SkyShader still className="h-28" innerClassName="h-full">
        <div className="absolute inset-0 bg-[#10308F]/35" />
        <div className="relative flex items-start justify-between gap-2 px-5 pt-4 text-white">
          <p className="pt-1 text-sm font-medium">
            {count} {count === 1 ? "tarefa" : "tarefas"}
          </p>
          <div className="flex shrink-0 items-center gap-1.5 text-xs font-medium">
            {column.nextDue && (
              <span className="rounded-lg bg-white/20 px-2.5 py-1.5 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.25)]">
                Próxima: {column.nextDue}
              </span>
            )}
            {column.lateCount > 0 && (
              <span className="rounded-lg bg-white px-2.5 py-1.5 text-foreground">
                {column.lateCount} {column.lateCount === 1 ? "atrasada" : "atrasadas"}
              </span>
            )}
          </div>
        </div>
      </SkyShader>

      <SmoothBox
        radius={28}
        border={0}
        borderTop="transparent"
        borderBottom="transparent"
        className="-mt-12 min-w-0"
        innerClassName="flex min-h-72 flex-col gap-3 px-5 pt-6 pb-5"
      >
        <h2 id={`column-${column.id}`} className="flex items-center gap-2 text-lg">
          Tarefas
          <Icon className="size-[18px] text-primary" aria-hidden="true" />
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
              <TaskRow
                key={task.id}
                task={task}
                lifted={drag?.task.id === task.id}
                onStartDrag={onStartDrag}
                onOpenTask={onOpenTask}
                onToggleTask={onToggleTask}
              />
            ))}
          </ul>
        ) : showDropZone ? null : (
          <p className="py-6 text-sm text-muted-foreground">
            {column.id === "done" ? "As tarefas concluídas aparecem aqui." : "Nada por aqui. Arraste uma tarefa ou adicione uma nova."}
          </p>
        )}

        {showDropZone && <BoardDropZone height={drag.height} active={drag.over === column.status} />}

        {column.id !== "done" && (
          <Button
            variant="secondary"
            onClick={() => onAddTask(column.status)}
            className="mt-auto self-end bg-accent text-accent-foreground shadow-none hover:bg-accent/70"
          >
            Adicionar tarefa
          </Button>
        )}
      </SmoothBox>
    </SmoothBox>
  );
}
