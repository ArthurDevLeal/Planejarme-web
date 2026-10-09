import { Card } from "../card";
import {
  SkeletonAction,
  SkeletonBadge,
  SkeletonHeader,
  SkeletonIcon,
  SkeletonText,
} from "../skeleton-parts";
import type { BoardColumn, BoardTask } from "../tarefas/pendencias/board-data";
import type { ListTask } from "../tarefas/pendencias/list-data";

export function ListTaskSkeleton({ task }: { task: ListTask }) {
  return (
    <div className="flex flex-col items-stretch gap-4 @2xl/card:flex-row @2xl/card:items-center @2xl/card:justify-between">
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-4">
        <SkeletonIcon className="size-4" />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <SkeletonText className="text-sm font-medium">
            {task.title}
          </SkeletonText>
          {!!task.attachmentCount && (
            <SkeletonText className="text-xs">
              {task.attachmentCount}{" "}
              {task.attachmentCount === 1 ? "anexo" : "anexos"}
            </SkeletonText>
          )}
        </div>
        <div className="flex min-w-0 basis-full flex-wrap items-center gap-2 @2xl/card:basis-auto">
          <SkeletonText className="mr-1 text-xs">
            {task.discipline}
          </SkeletonText>
          <SkeletonBadge>{task.priority}</SkeletonBadge>
          <SkeletonBadge>{task.dueDate}</SkeletonBadge>
        </div>
      </div>
      <div className="flex shrink-0 items-center justify-end gap-1">
        <SkeletonAction size="icon-sm" />
        <SkeletonAction size="icon-sm" />
      </div>
    </div>
  );
}

export function ListSectionSkeleton({
  title,
  tasks,
}: {
  title: string;
  tasks: ListTask[];
}) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <SkeletonIcon className="size-5" />
        <SkeletonText className="skeleton-heading text-lg font-semibold">
          {title} ({tasks.length})
        </SkeletonText>
      </div>
      <div className="grid grid-cols-1 gap-5 @4xl/card:grid-cols-2">
        {tasks.map((task) => (
          <Card key={task.id} className="bg-primary text-primary-foreground">
            <ListTaskSkeleton task={task} />
          </Card>
        ))}
      </div>
    </>
  );
}

export function BoardTaskSkeleton({ task }: { task: BoardTask }) {
  return (
    <>
      <SkeletonHeader
        title={task.title}
        description={task.description}
        emptyDescription
      />
      <div className="flex min-w-0 items-center gap-1.5">
        <SkeletonIcon className="size-5" />
        <SkeletonText className="text-xs">{task.dueDate}</SkeletonText>
      </div>
      <div>
        {!!task.attachments && (
          <div className="flex items-center">
            <SkeletonIcon className="size-3" />
            <SkeletonText className="text-xs">
              {task.attachments} {task.attachments === 1 ? "anexo" : "anexos"}
            </SkeletonText>
          </div>
        )}
        <div className="flex items-start justify-between gap-3">
          <SkeletonBadge>{task.priority}</SkeletonBadge>
          <SkeletonText className="text-xs font-medium">
            {task.discipline}
          </SkeletonText>
        </div>
      </div>
    </>
  );
}

export function BoardColumnSkeleton({ column }: { column: BoardColumn }) {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div id={`column-${column.id}`}>
          <SkeletonText className="skeleton-heading text-lg font-semibold">
            {column.title} ({column.tasks.length})
          </SkeletonText>
        </div>
        <SkeletonAction size="icon-sm" />
      </div>
      <div className="flex flex-col gap-5">
        {column.tasks.map((task) => (
          <Card key={task.id} className="bg-primary text-primary-foreground">
            <BoardTaskSkeleton task={task} />
          </Card>
        ))}
        {column.tasks.length === 0 && (
          <div className="rounded-2xl border border-dashed border-border px-4 py-8 text-center">
            <SkeletonText className="mx-auto text-xs">
              Nenhuma tarefa nesta etapa.
            </SkeletonText>
          </div>
        )}
      </div>
    </>
  );
}
