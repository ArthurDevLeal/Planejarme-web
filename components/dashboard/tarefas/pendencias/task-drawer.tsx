"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { useSWRConfig } from "swr";
import { tasksApi } from "@/api/resources";
import { routes } from "@/api/routes";
import { DateInput, SubjectSelect } from "@/components/dashboard/new-record/controls";
import { pillClass } from "@/components/dashboard/new-record/config";
import type { DisciplineOption } from "@/components/dashboard/new-record/types";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerClose, DrawerContent, DrawerTitle } from "@/components/ui/drawer";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useApiQuery } from "@/hooks/use-api";
import type { TaskPatch } from "@/hooks/use-pendencias-page";
import { getTaskDateKey, PRIORITY_DIFF_MAP } from "@/lib/pendencias-helpers";
import type { Task } from "@/schemas/dashboard/task-schema";
import { IconTrash, IconX } from "@tabler/icons-react";
import { BOARD_COLUMNS, COLUMN_THEME, columnForStatus } from "./board-data";
import { TaskAttachments } from "./task-attachments";

// O editor pesa e só serve aqui: entra junto com o primeiro drawer aberto.
const TaskDescriptionEditor = dynamic(
  () => import("./task-description-editor").then((mod) => mod.TaskDescriptionEditor),
  { ssr: false, loading: () => <Skeleton className="h-40" /> },
);

const STATUS_OPTIONS = BOARD_COLUMNS.map((column) => ({ value: column.status, label: column.title }));
const PRIORITY_OPTIONS = [
  { value: "HIGH", label: "Alta" },
  { value: "MEDIUM", label: "Média" },
  { value: "LOW", label: "Baixa" },
];

function FieldSelect({
  id,
  value,
  options,
  onChange,
}: {
  id: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <Select items={options} value={value} onValueChange={(next) => next && onChange(next)}>
      <SelectTrigger id={id} className={`${pillClass} w-full justify-between`}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function TaskDescription({ taskId }: { taskId: string }) {
  const key = routes.tasks.byId(taskId);
  const { data, error, refetch } = useApiQuery(key, tasksApi.get);
  const { mutate } = useSWRConfig();

  if (error && !data) {
    return (
      <div role="alert" className="flex items-center justify-between gap-3 rounded-2xl bg-muted p-4 text-sm">
        Não foi possível carregar a descrição.
        <Button variant="outline" size="sm" onClick={() => void refetch()}>
          Tentar de novo
        </Button>
      </div>
    );
  }
  if (!data) return <Skeleton className="h-40" />;

  return (
    <TaskDescriptionEditor
      taskId={taskId}
      initialContent={data.description ?? null}
      onSave={async (description) => {
        const saved = await tasksApi.update(taskId, { description });
        await mutate(key, saved, { revalidate: false });
      }}
    />
  );
}

function TaskDrawerBody({
  task,
  disciplines,
  onChange,
  onDelete,
}: {
  task: Task;
  disciplines: DisciplineOption[];
  onChange: (id: string, patch: TaskPatch) => void;
  onDelete: (task: Task) => void;
}) {
  const [title, setTitle] = useState(task.title);
  const [dueDate, setDueDate] = useState(getTaskDateKey(task.dueDate));
  const column = columnForStatus(task.status);
  const status = BOARD_COLUMNS.find((item) => item.id === column)!.status;
  const priority = PRIORITY_DIFF_MAP[task.priority]?.toUpperCase() ?? "MEDIUM";

  function saveTitle() {
    const next = title.trim();
    if (next && next !== task.title) onChange(task.id, { title: next });
    else setTitle(task.title);
  }

  return (
    <>
      <div
        className="flex h-24 shrink-0 items-start justify-end gap-1.5 bg-cover p-3"
        style={{ backgroundImage: COLUMN_THEME[column].cover }}
      >
        <Button
          variant="secondary"
          size="icon-sm"
          aria-label="Mover tarefa para a lixeira"
          onClick={() => onDelete(task)}
        >
          <IconTrash aria-hidden="true" />
        </Button>
        <DrawerClose render={<Button variant="secondary" size="icon-sm" aria-label="Fechar" />}>
          <IconX aria-hidden="true" />
        </DrawerClose>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto overscroll-contain px-5 py-5 sm:px-7">
        <DrawerTitle render={<div />} className="-mx-2">
          <textarea
            aria-label="Nome da tarefa"
            rows={1}
            maxLength={200}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            onBlur={saveTitle}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                event.currentTarget.blur();
              }
            }}
            className="w-full resize-none rounded-xl bg-transparent px-2 py-1 text-2xl leading-tight font-bold [field-sizing:content] hover:bg-muted/60 focus:bg-muted/60"
          />
        </DrawerTitle>

        <div className="grid grid-cols-1 gap-x-4 gap-y-3 rounded-2xl bg-muted/60 p-3 sm:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-1.5">
            <Label htmlFor="drawer-task-status">Etapa</Label>
            <FieldSelect
              id="drawer-task-status"
              value={status}
              options={STATUS_OPTIONS}
              onChange={(value) => onChange(task.id, { status: value })}
            />
          </div>
          <div className="flex min-w-0 flex-col gap-1.5">
            <Label htmlFor="drawer-task-priority">Prioridade</Label>
            <FieldSelect
              id="drawer-task-priority"
              value={priority}
              options={PRIORITY_OPTIONS}
              onChange={(value) => onChange(task.id, { priority: value })}
            />
          </div>
          <div className="flex min-w-0 flex-col gap-1.5">
            <Label htmlFor="drawer-task-discipline">Disciplina</Label>
            <SubjectSelect
              id="drawer-task-discipline"
              value={task.disciplineId ?? ""}
              disciplines={disciplines}
              onChange={(value) => value && onChange(task.id, { disciplineId: value })}
            />
          </div>
          <div className="flex min-w-0 flex-col gap-1.5">
            <Label htmlFor="drawer-task-due">Entrega</Label>
            <DateInput
              id="drawer-task-due"
              value={dueDate}
              onChange={(event) => {
                setDueDate(event.target.value);
                // Digitando o ano, o navegador emite 0002, 0020...: só vale o ano completo.
                if (/^20\d\d-/.test(event.target.value)) onChange(task.id, { dueDate: event.target.value });
              }}
            />
          </div>
        </div>

        <section aria-labelledby="task-description-title" className="flex flex-col gap-2">
          <h3 id="task-description-title" className="text-sm font-semibold">
            Descrição
          </h3>
          <TaskDescription taskId={task.id} />
        </section>

        <TaskAttachments taskId={task.id} />
      </div>
    </>
  );
}

interface TaskDrawerProps {
  task: Task | null;
  disciplines: DisciplineOption[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onChange: (id: string, patch: TaskPatch) => void;
  onDelete: (task: Task) => void;
}

export function TaskDrawer({ task, disciplines, open, onOpenChange, onChange, onDelete }: TaskDrawerProps) {
  return (
    <Drawer open={open && task !== null} onOpenChange={onOpenChange}>
      <DrawerContent className="sm:w-[42rem]">
        {task && <TaskDrawerBody key={task.id} task={task} disciplines={disciplines} onChange={onChange} onDelete={onDelete} />}
      </DrawerContent>
    </Drawer>
  );
}
