"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Material } from "@/schemas/dashboard/material-schema";
import { IconFileCheck } from "@tabler/icons-react";

interface ClassifyMaterialDialogProps {
  material: Material | null;
  disciplines: Array<{ id: string; name: string }>;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onClassify: (materialId: string, disciplineId: string) => Promise<boolean | void>;
}

export function ClassifyMaterialDialog({
  material,
  disciplines,
  open,
  onOpenChange,
  onClassify,
}: ClassifyMaterialDialogProps) {
  const [selectedDisciplineId, setSelectedDisciplineId] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!material) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!material || !selectedDisciplineId) return;
    setIsSubmitting(true);
    try {
      await onClassify(material.id, selectedDisciplineId);
      onOpenChange(false);
      setSelectedDisciplineId("");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader className="gap-2">
            <div className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
              <IconFileCheck className="size-5" />
            </div>
            <DialogTitle className="text-lg font-semibold">
              Classificar e Vincular Material
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              Selecione a disciplina correspondente ao arquivo{" "}
              <span className="font-semibold text-foreground">
                &quot;{material.title}&quot;
              </span>
              .
            </DialogDescription>
          </DialogHeader>

          <div className="py-4 flex flex-col gap-2">
            <Label htmlFor="classify-discipline-select">Disciplina</Label>
            <Select
              value={selectedDisciplineId}
              onValueChange={(val) => setSelectedDisciplineId(val ?? "")}
              items={disciplines.map((d) => ({ value: d.id, label: d.name }))}
            >
              <SelectTrigger id="classify-discipline-select" className="w-full">
                <SelectValue
                  placeholder={
                    disciplines.length === 0
                      ? "Nenhuma disciplina cadastrada"
                      : "Selecione uma disciplina..."
                  }
                />
              </SelectTrigger>
              <SelectContent>
                {disciplines.map((d) => (
                  <SelectItem key={d.id} value={d.id}>
                    {d.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <DialogFooter className="mt-4 flex gap-2 sm:justify-end">
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || !selectedDisciplineId}
            >
              {isSubmitting ? "Vinculando..." : "Salvar na disciplina"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
