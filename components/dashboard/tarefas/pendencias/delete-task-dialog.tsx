"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { Task } from "@/schemas/dashboard/task-schema";
import { IconTrash } from "@tabler/icons-react";

interface DeleteTaskDialogProps {
  task: Task | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (id: string) => void;
}

export function DeleteTaskDialog({
  task,
  open,
  onOpenChange,
  onConfirm }: DeleteTaskDialogProps) {
  if (!task) return null;

  function handleConfirm() {
    if (!task) return;
    onConfirm(task.id);
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader className="gap-2">
          <DialogTitle className="text-lg font-semibold">
            Excluir tarefa
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            Tem certeza de que deseja excluir a tarefa{" "}
            <span className="font-semibold text-foreground">
              &quot;{task.title}&quot;
            </span>
            ? Ela fica na lixeira por 30 dias e pode ser restaurada.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="mt-4 flex gap-2 sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Cancelar
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleConfirm}
          >
            <IconTrash className="size-4 mr-1.5" />
            Mover para a lixeira
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
