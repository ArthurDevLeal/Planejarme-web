"use client";

import { Button } from "@/components/ui/button";
import { MenuItem } from "@/components/ui/menu";
import { NewRecord } from "@/components/dashboard/new-record";
import type { DrivePlace } from "@/lib/drive-helpers";
import { IconFilePlus, IconFolderPlus } from "@tabler/icons-react";
import { useState } from "react";
import { UploadCard } from "../upload-card";
import { SearchDialog } from "./search-dialog";
import { useArquivosContext } from "./context";

/** As ações do cabeçalho, no celular: um "+" dentro da busca. */
export function ArquivosAddMenu({ place }: { place: DrivePlace }) {
  const { disciplines, drive } = useArquivosContext();
  const [addingMaterial, setAddingMaterial] = useState(false);

  return (
    <>
      <UploadCard compact>
        {place.kind !== "previous" && <MenuItem onClick={() => drive.create(place)}><IconFolderPlus stroke={1.6} /> Nova pasta</MenuItem>}
        <MenuItem onClick={() => setAddingMaterial(true)}><IconFilePlus stroke={1.6} /> Adicionar material</MenuItem>
      </UploadCard>
      <NewRecord.SingleFormDialog
        type="material"
        disciplines={disciplines}
        hideTrigger
        open={addingMaterial}
        onOpenChange={setAddingMaterial}
        title="Adicionar material"
        description="Preencha os dados do material que deseja guardar."
      />
    </>
  );
}

export function ArquivosHeaderActions({ place }: { place: DrivePlace }) {
  const { disciplines, drive } = useArquivosContext();

  return (
    <>
      <div className="max-md:hidden"><SearchDialog /></div>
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
