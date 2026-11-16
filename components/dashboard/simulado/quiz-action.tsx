"use client";

import { useRouter } from "next/navigation";
import { useState, type ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { useBilling } from "@/hooks/use-user";
import { UPGRADE_HREF } from "@/lib/api-errors";
import { GenerateQuizDialog, type GenerateQuizDialogProps } from "./generate-dialog";

type QuizActionProps = Omit<GenerateQuizDialogProps, "open" | "onOpenChange"> &
  Pick<ComponentProps<typeof Button>, "variant" | "className" | "size"> & { label?: string };

/** "Gerar simulado": abre o diálogo no Pro; no gratuito mostra o caminho do upgrade, como os outros limites do plano. */
export function QuizAction({ label = "Gerar simulado", variant = "outline", className, size, ...dialog }: QuizActionProps) {
  const router = useRouter();
  const { billing } = useBilling();
  const [open, setOpen] = useState(false);

  function start() {
    // Enquanto o plano carrega, abre o diálogo: a API recusa o gratuito com uma mensagem clara.
    if (billing && billing.plan !== "PRO") {
      toast.add({
        type: "info",
        title: "Simulados são do plano Pro",
        description: "Gere questões a partir dos seus materiais antes de cada prova.",
        actionProps: { children: "Fazer upgrade", onClick: () => router.push(UPGRADE_HREF) },
      });
      return;
    }
    setOpen(true);
  }

  return (
    <>
      <Button variant={variant} size={size} className={className} onClick={start}>{label}</Button>
      <GenerateQuizDialog {...dialog} open={open} onOpenChange={setOpen} />
    </>
  );
}
