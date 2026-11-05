"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SmoothBox } from "@/components/ui/smooth-box";
import { type TaskFormValues, type TaskPriority } from "@/schemas/dashboard/forms/task-form-schema";
import type { Task } from "@/schemas/dashboard/task-schema";
import type { DisciplineOption } from "@/components/dashboard/new-record/types";
import { DateInput, DifficultyPicker, SubjectSelect } from "@/components/dashboard/new-record/controls";
import { NewRecordField } from "@/components/dashboard/new-record/field";
import { pillClass } from "@/components/dashboard/new-record/config";
import { getTaskDateKey, PRIORITY_DIFF_MAP } from "@/lib/pendencias-helpers";
import { IconCheck, IconPencil } from "@tabler/icons-react";
import { TaskAttachments } from "./task-attachments";

interface EditTaskDialogProps {
  task: Task | null;
  disciplines: DisciplineOption[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (id: string, values: TaskFormValues) => Promise<boolean>;
  isSaving?: boolean;
}

export function EditTaskDialog({
  task,
  disciplines,
  open,
  onOpenChange,
  onSave,
  isSaving = false,
}: EditTaskDialogProps) {
  const [title, setTitle] = useState("");
  const [disciplineId, setDisciplineId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  // Repreenche o formulário durante o render ao abrir ou trocar de tarefa (evita setState em efeito).
  const [syncedTask, setSyncedTask] = useState<Task | null>(null);
  const activeTask = open ? task : null;
  if (activeTask !== syncedTask) {
    setSyncedTask(activeTask);
    if (activeTask) {
      setTitle(activeTask.title);
      setDisciplineId(activeTask.disciplineId ?? "");
      setDueDate(getTaskDateKey(activeTask.dueDate));
      setPriority(PRIORITY_DIFF_MAP[activeTask.priority] ?? "medium");
      setErrors({});
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!task) return;

    const values = {
      title: title.trim(),
      disciplineId,
      dueDate,
      priority,
    };

    // Manual validation via TaskFormSchema (valibot)
    const errMap: Record<string, string[]> = {};
    if (!values.title) errMap.title = ["Informe o nome da tarefa"];
    if (!values.disciplineId) errMap.disciplineId = ["Selecione a disciplina"];
    if (!values.dueDate) errMap.dueDate = ["Selecione a data de vencimento"];

    if (Object.keys(errMap).length > 0) {
      setErrors(errMap);
      return;
    }

    setErrors({});
    const success = await onSave(task.id, values);
    if (success) {
      onOpenChange(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg p-0 border-none bg-transparent shadow-none">
        <div className="drop-shadow-xl">
        <SmoothBox
          radius={28}
          border={1}
          borderTop="var(--border)"
          borderBottom="var(--border)"
          fill="var(--background)"
          innerClassName="flex flex-col gap-4 p-6"
        >
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl font-semibold">
              <IconPencil className="size-5 text-primary" />
              Editar tarefa
            </DialogTitle>
            <DialogDescription>
              Atualize as informações da tarefa selecionada.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <fieldset disabled={isSaving} className="flex flex-col gap-4">
              <div className="flex flex-col gap-4 rounded-2xl bg-primary p-5 text-primary-foreground">
                <NewRecordField
                  label="Nome da tarefa"
                  htmlFor="edit-task-title"
                  errors={errors.title ?? null}
                >
                  <Input
                    id="edit-task-title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Digite a sua tarefa aqui..."
                    className={pillClass}
                  />
                </NewRecordField>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <NewRecordField
                    label="Disciplina"
                    htmlFor="edit-task-discipline"
                    errors={errors.disciplineId ?? null}
                  >
                    <SubjectSelect
                      id="edit-task-discipline"
                      value={disciplineId}
                      onChange={(val) => setDisciplineId(val)}
                      disciplines={disciplines}
                    />
                  </NewRecordField>

                  <NewRecordField
                    label="Data de vencimento"
                    htmlFor="edit-task-due-date"
                    errors={errors.dueDate ?? null}
                  >
                    <DateInput
                      id="edit-task-due-date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                    />
                  </NewRecordField>
                </div>

                <NewRecordField
                  label="Selecione a dificuldade"
                  errors={errors.priority ?? null}
                >
                  <DifficultyPicker
                    value={priority}
                    onChange={(val) => setPriority(val)}
                  />
                </NewRecordField>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                >
                  Cancelar
                </Button>
                <Button type="submit" disabled={isSaving}>
                  <IconCheck className="size-4 mr-1.5" />
                  {isSaving ? "Salvando..." : "Salvar alterações"}
                </Button>
              </div>
            </fieldset>
          </form>

          {task && <TaskAttachments taskId={task.id} />}
        </SmoothBox>
        </div>
      </DialogContent>
    </Dialog>
  );
}
