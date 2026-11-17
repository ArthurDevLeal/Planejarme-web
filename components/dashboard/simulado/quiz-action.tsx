"use client";

import { useState, type ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { GenerateQuizDialog, type GenerateQuizDialogProps } from "./generate-dialog";

type QuizActionProps = Omit<GenerateQuizDialogProps, "open" | "onOpenChange"> &
  Pick<ComponentProps<typeof Button>, "variant" | "className" | "size"> & { label?: string };

/** "Gerar simulado": abre o diálogo para todos; o limite do mês aparece lá dentro. */
export function QuizAction({ label = "Gerar simulado", variant = "outline", className, size, ...dialog }: QuizActionProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant={variant} size={size} className={className} onClick={() => setOpen(true)}>{label}</Button>
      <GenerateQuizDialog {...dialog} open={open} onOpenChange={setOpen} />
    </>
  );
}
