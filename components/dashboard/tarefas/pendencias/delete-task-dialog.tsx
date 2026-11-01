"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { Task } from "@/schemas/dashboard/task-schema";
import { IconAlertTriangle, IconTrash } from "@tabler/icons-react";

interface DeleteTaskDialogProps {
  task: Task | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (id: string) => Promise<void>;
  isDeleting?: boolean;
}

export function DeleteTaskDialog({
  task,
  open,
  onOpenChange,
  onConfirm,
  isDeleting = false,
}: DeleteTaskDialogProps) {
  if (!task) return null;

  async function handleConfirm() {
    if (!task) return;
    await onConfirm(task.id);
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader className="gap-2">
          <div className="flex size-10 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <IconAlertTriangle className="size-5" />
          </div>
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
            disabled={isDeleting}
            onClick={() => onOpenChange(false)}
          >
            Cancelar
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={isDeleting}
            onClick={handleConfirm}
          >
            <IconTrash className="size-4 mr-1.5" />
            {isDeleting ? "Excluindo..." : "Mover para a lixeira"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
