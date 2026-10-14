"use client";

import { NewRecord } from "@/components/dashboard/new-record";
import { SearchDialog } from "./search-dialog";
import { useArquivosContext } from "./context";

export function ArquivosHeaderActions() {
  const { disciplines } = useArquivosContext();

  return (
    <>
      <SearchDialog />
      <NewRecord.SingleFormDialog
        type="material"
        disciplines={disciplines}
        triggerLabel="Adicionar material"
        title="Adicionar material"
        description="Preencha os dados do material que deseja guardar."
      />
    </>
  );
}
