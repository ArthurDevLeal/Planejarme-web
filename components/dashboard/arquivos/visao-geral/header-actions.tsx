"use client";

import { Button } from "@/components/ui/button";
import { NewRecord } from "@/components/dashboard/new-record";
import type { DrivePlace } from "@/lib/drive-helpers";
import { IconFolderPlus } from "@tabler/icons-react";
import { SearchDialog } from "./search-dialog";
import { useArquivosContext } from "./context";

export function ArquivosHeaderActions({ place }: { place: DrivePlace }) {
  const { disciplines, drive } = useArquivosContext();

  return (
    <>
      <SearchDialog />
      {place.kind !== "previous" && (
        <Button type="button" variant="secondary" size="lg" className="h-12" onClick={() => drive.create(place)}>
          <IconFolderPlus aria-hidden /> Nova pasta
        </Button>
      )}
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
