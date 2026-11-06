"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { useSWRConfig } from "swr";
import { tasksApi } from "@/api/resources";
import { routes } from "@/api/routes";
import type { DisciplineOption } from "@/components/dashboard/new-record/types";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerClose, DrawerContent, DrawerTitle } from "@/components/ui/drawer";
import { DatePicker } from "@/components/ui/date-picker";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SkyShader } from "@/components/ui/sky-shader";
import { Skeleton } from "@/components/ui/skeleton";
import { useApiQuery } from "@/hooks/use-api";
import type { TaskPatch } from "@/hooks/use-pendencias-page";
import { getTaskDateKey, PRIORITY_DIFF_MAP } from "@/lib/pendencias-helpers";
import type { Task } from "@/schemas/dashboard/task-schema";
import {
  IconBook2,
  IconCalendarEvent,
  IconFlag,
  IconLayoutKanban,
  IconTrash,
  IconX,
  type Icon,
} from "@tabler/icons-react";
import type { ReactNode } from "react";
import { BOARD_COLUMNS, columnForStatus } from "./board-data";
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

// Sem caixa em repouso: o valor parece texto e só vira controle ao passar o mouse ou focar.
const propertyControl = "h-9 w-fit max-w-full rounded-xl bg-transparent px-2.5 font-medium shadow-none ring-0 hover:bg-muted";

function Property({ icon: Icon, label, htmlFor, children }: { icon: Icon; label: string; htmlFor: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[7rem_minmax(0,1fr)] items-center gap-2">
      <Label htmlFor={htmlFor} className="flex items-center gap-2 font-normal text-muted-foreground">
        <Icon className="size-4 shrink-0" aria-hidden="true" />
        {label}
      </Label>
      {children}
    </div>
  );
}

function PropertySelect({
  id,
  value,
  options,
  placeholder,
  onChange,
}: {
  id: string;
  value: string;
  options: { value: string; label: string }[];
  placeholder?: string;
  onChange: (value: string) => void;
}) {
  return (
    <Select items={options} value={value} onValueChange={(next) => next && onChange(next)}>
      <SelectTrigger id={id} size="sm" className={propertyControl}>
        <SelectValue placeholder={placeholder} />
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
  const status = BOARD_COLUMNS.find((item) => item.id === columnForStatus(task.status))!.status;
  const priority = PRIORITY_DIFF_MAP[task.priority]?.toUpperCase() ?? "MEDIUM";

  function saveTitle() {
    const next = title.trim();
    if (next && next !== task.title) onChange(task.id, { title: next });
    else setTitle(task.title);
  }

  return (
    <>
      <div className="shrink-0 p-2">
        <SkyShader still>
          <div className="absolute inset-0 bg-[#10308F]/35" />
          <div className="relative p-3 pb-5 sm:px-5">
            <div className="flex justify-end gap-1.5">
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
            <DrawerTitle render={<div />} className="-mx-2 mt-6">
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
                className="w-full resize-none rounded-xl bg-transparent px-2 py-1 text-2xl! leading-tight font-bold [field-sizing:content] text-white outline-none hover:bg-white/10 focus:bg-white/15 sm:text-3xl!"
              />
            </DrawerTitle>
          </div>
        </SkyShader>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto overscroll-contain px-5 pt-4 pb-5 sm:px-7">
        <div className="flex flex-col gap-0.5">
          <Property icon={IconLayoutKanban} label="Etapa" htmlFor="drawer-task-status">
            <PropertySelect
              id="drawer-task-status"
              value={status}
              options={STATUS_OPTIONS}
              onChange={(value) => onChange(task.id, { status: value })}
            />
          </Property>
          <Property icon={IconFlag} label="Prioridade" htmlFor="drawer-task-priority">
            <PropertySelect
              id="drawer-task-priority"
              value={priority}
              options={PRIORITY_OPTIONS}
              onChange={(value) => onChange(task.id, { priority: value })}
            />
          </Property>
          <Property icon={IconBook2} label="Disciplina" htmlFor="drawer-task-discipline">
            <PropertySelect
              id="drawer-task-discipline"
              value={task.disciplineId ?? ""}
              options={disciplines.map((discipline) => ({ value: discipline.id, label: discipline.name }))}
              placeholder="Sem disciplina"
              onChange={(value) => onChange(task.id, { disciplineId: value })}
            />
          </Property>
          <Property icon={IconCalendarEvent} label="Entrega" htmlFor="drawer-task-due">
            <DatePicker
              id="drawer-task-due"
              className={propertyControl}
              value={dueDate}
              onValueChange={(value) => {
                setDueDate(value);
                onChange(task.id, { dueDate: value });
              }}
            />
          </Property>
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
