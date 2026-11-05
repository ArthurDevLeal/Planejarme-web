"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { useArquivosPage, type ArquivosPageHook, type ArquivosPageInitialData } from "@/hooks/use-arquivos-page";
import type { DrivePlace } from "@/lib/drive-helpers";
import type { Folder } from "@/schemas/dashboard/folder-schema";
import type { Material } from "@/schemas/dashboard/material-schema";
import type { ShareTarget } from "@/schemas/dashboard/share-schema";
import { DeleteFolderDialog, FolderNameDialog, MoveDialog, type MoveItem } from "../drive/drive-dialogs";
import { ShareDialog } from "../drive/share-dialog";
import { FilePreviewDialog } from "../preview/file-preview-dialog";

type Pending =
  | { kind: "create"; place: DrivePlace }
  | { kind: "rename"; folder: Folder }
  | { kind: "move"; item: MoveItem }
  | { kind: "remove"; folder: Folder }
  | null;

type DriveActions = {
  create: (place: DrivePlace) => void;
  rename: (folder: Folder) => void;
  move: (item: MoveItem) => void;
  remove: (folder: Folder) => void;
  share: (target: ShareTarget) => void;
};

type ArquivosContextValue = ArquivosPageHook & {
  openPreview: (material: Material, list?: Material[]) => void;
  drive: DriveActions;
};

const ArquivosContext = createContext<ArquivosContextValue | null>(null);

export function ArquivosProvider({
  children,
  ...props
}: ArquivosPageInitialData & { children: ReactNode }) {
  const page = useArquivosPage(props);
  const [preview, setPreview] = useState<{ material: Material; list: Material[] } | null>(null);
  const [pending, setPending] = useState<Pending>(null);
  const [sharing, setSharing] = useState<ShareTarget | null>(null);

  const openPreview = useCallback((material: Material, list: Material[] = [material]) => {
    setPreview({ material, list });
  }, []);

  const drive = useMemo<DriveActions>(() => ({
    create: (place) => setPending({ kind: "create", place }),
    rename: (folder) => setPending({ kind: "rename", folder }),
    move: (item) => setPending({ kind: "move", item }),
    remove: (folder) => setPending({ kind: "remove", folder }),
    share: setSharing,
  }), []);

  const value = useMemo(() => ({ ...page, openPreview, drive }), [page, openPreview, drive]);
  const close = () => setPending(null);

  return (
    <ArquivosContext.Provider value={value}>
      {children}
      <FilePreviewDialog
        material={preview?.material ?? null}
        list={preview?.list ?? []}
        onSelect={(material) => setPreview((current) => current && { ...current, material })}
        onClose={() => setPreview(null)}
      />
      <ShareDialog target={sharing} shares={page.shares} onClose={() => setSharing(null)} />
      {pending?.kind === "create" && (
        <FolderNameDialog title="Nova pasta" action="Criar pasta" initialName="" onClose={close} onSubmit={(name) => page.createFolder(name, pending.place)} />
      )}
      {pending?.kind === "rename" && (
        <FolderNameDialog title="Renomear pasta" action="Salvar" initialName={pending.folder.name} onClose={close} onSubmit={(name) => page.renameFolder(pending.folder.id, name)} />
      )}
      {pending?.kind === "move" && (
        <MoveDialog item={pending.item} disciplines={page.allDisciplines} folders={page.folders} onClose={close} onMove={(option) => page.moveItem(pending.item, option)} />
      )}
      {pending?.kind === "remove" && (
        <DeleteFolderDialog folder={pending.folder} onClose={close} onConfirm={() => page.trashFolder(pending.folder.id)} />
      )}
    </ArquivosContext.Provider>
  );
}

export function useArquivosContext() {
  const context = useContext(ArquivosContext);
  if (!context) {
    throw new Error("useArquivosContext deve ser utilizado dentro de um ArquivosProvider");
  }
  return context;
}
