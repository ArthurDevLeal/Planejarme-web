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
import { IconCalendarStats } from "@tabler/icons-react";
import type { SemesterItem } from "@/schemas/dashboard/semester-schema";

interface SwitchSemesterDialogProps {
  semester: SemesterItem | null;
  rangeLabel: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (id: string) => Promise<boolean>;
  isSwitching?: boolean;
}

/** Confirmação antes de trocar o semestre em exibição. */
export function SwitchSemesterDialog({
  semester,
  rangeLabel,
  open,
  onOpenChange,
  onConfirm,
  isSwitching = false,
}: SwitchSemesterDialogProps) {
  if (!semester) return null;

  async function handleConfirm() {
    if (!semester) return;
    const switched = await onConfirm(semester.id);
    if (switched) onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader className="gap-2">
          <div className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
            <IconCalendarStats className="size-5" />
          </div>
          <DialogTitle className="text-lg font-semibold">Trocar de semestre</DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            Você vai passar a exibir{" "}
            <span className="font-semibold text-foreground">{semester.name}</span>
            {rangeLabel ? ` (${rangeLabel})` : ""}. Os dados do semestre atual continuam salvos
            e você pode alternar de volta quando quiser.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="mt-4 flex gap-2 sm:justify-end">
          <Button
            type="button"
            variant="outline"
            disabled={isSwitching}
            onClick={() => onOpenChange(false)}
          >
            Cancelar
          </Button>
          <Button type="button" disabled={isSwitching} onClick={() => void handleConfirm()}>
            {isSwitching ? "Trocando..." : "Trocar semestre"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
