"use client";

import { NewRecord } from "@/components/dashboard/new-record";
import { useArquivosContext } from "./visao-geral/context";

export function AddShortcutAction() {
  const { disciplines } = useArquivosContext();

  return (
    <NewRecord.SingleFormDialog
      type="shortcut"
      disciplines={disciplines}
      triggerLabel="Adicionar atalho"
      title="Adicionar atalho"
      description="Informe um nome e o link que deseja guardar."
    />
  );
}
