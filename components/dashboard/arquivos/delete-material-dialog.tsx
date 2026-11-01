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
import type { Material } from "@/schemas/dashboard/material-schema";
import { IconAlertTriangle, IconTrash } from "@tabler/icons-react";

interface DeleteMaterialDialogProps {
  material: Material | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (id: string) => Promise<boolean | void>;
  isDeleting?: boolean;
  itemTypeLabel?: string;
}

export function DeleteMaterialDialog({
  material,
  open,
  onOpenChange,
  onConfirm,
  isDeleting = false,
  itemTypeLabel = "material",
}: DeleteMaterialDialogProps) {
  if (!material) return null;

  async function handleConfirm() {
    if (!material) return;
    await onConfirm(material.id);
    onOpenChange(false);
  }

  const label = itemTypeLabel.toLowerCase();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader className="gap-2">
          <div className="flex size-10 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <IconAlertTriangle className="size-5" />
          </div>
          <DialogTitle className="text-lg font-semibold">
            Remover {label}
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            Tem certeza de que deseja remover o {label}{" "}
            <span className="font-semibold text-foreground">
              &quot;{material.title}&quot;
            </span>
            ? Ele sai da sua lista de {label === "atalho" ? "atalhos" : "materiais"} e fica na lixeira por 30 dias.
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
            {isDeleting ? "Removendo..." : `Remover ${label}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
