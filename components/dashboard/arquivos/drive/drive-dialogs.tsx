"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { buildMoveOptions, subtreeIds, type MoveOption } from "@/lib/drive-helpers";
import { cn } from "@/lib/utils";
import type { Folder } from "@/schemas/dashboard/folder-schema";
import type { Material } from "@/schemas/dashboard/material-schema";
import { IconBook2, IconFolder, IconInbox } from "@tabler/icons-react";

export function FolderNameDialog({ title, action, initialName, onClose, onSubmit }: {
  title: string;
  action: string;
  initialName: string;
  onClose: () => void;
  onSubmit: (name: string) => Promise<boolean>;
}) {
  const [name, setName] = useState(initialName);
  const [saving, setSaving] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    const saved = await onSubmit(name.trim());
    setSaving(false);
    if (saved) onClose();
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <form onSubmit={(event) => void submit(event)} className="flex flex-col gap-5">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold">{title}</DialogTitle>
            <DialogDescription className="sr-only">Informe o nome da pasta.</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="folder-name">Nome da pasta</Label>
            <Input id="folder-name" autoFocus required maxLength={120} autoComplete="off" value={name} onChange={(event) => setName(event.target.value)} />
          </div>
          <DialogFooter className="flex gap-2 sm:justify-end">
            <Button type="button" variant="outline" className="px-4" disabled={saving} onClick={onClose}>Cancelar</Button>
            <Button type="submit" className="px-4" disabled={saving || !name.trim()}>{saving ? "Salvando..." : action}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export type MoveItem = { kind: "material"; material: Material } | { kind: "folder"; folder: Folder };

export function MoveDialog({ item, disciplines, folders, onClose, onMove }: {
  item: MoveItem;
  disciplines: { id: string; name: string }[];
  folders: Folder[];
  onClose: () => void;
  onMove: (option: MoveOption) => Promise<boolean>;
}) {
  const isFile = item.kind === "material";
  const name = isFile ? item.material.title : item.folder.name;
  const root: MoveOption = { key: "root", label: isFile ? "Caixa de entrada" : "Minhas pastas", depth: 0, folderId: null, disciplineId: null };
  const options = [root, ...buildMoveOptions(disciplines, folders, isFile ? new Set() : subtreeIds(folders, item.folder.id))];
  const [selected, setSelected] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit() {
    const option = options.find((entry) => entry.key === selected);
    if (!option) return;
    setSaving(true);
    const moved = await onMove(option);
    setSaving(false);
    if (moved) onClose();
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">Mover para</DialogTitle>
          <DialogDescription className="truncate">{name}</DialogDescription>
        </DialogHeader>

        <div role="radiogroup" aria-label="Destino" className="-m-1 flex max-h-[50dvh] flex-col gap-0.5 overflow-y-auto overscroll-contain p-1">
          {options.map((option) => {
            const Icon = option.key === "root" && isFile ? IconInbox : option.key.startsWith("discipline:") ? IconBook2 : IconFolder;
            return (
              <button
                key={option.key}
                type="button"
                role="radio"
                aria-checked={selected === option.key}
                onClick={() => setSelected(option.key)}
                style={{ paddingLeft: `${0.75 + option.depth * 1.25}rem` }}
                className={cn("flex min-h-10 shrink-0 items-center gap-2.5 rounded-xl pr-3 text-left text-sm transition-colors", selected === option.key ? "bg-accent text-accent-foreground" : "hover:bg-foreground/[0.04]")}
              >
                <Icon className="size-4.5 shrink-0" stroke={1.6} aria-hidden />
                <span className="min-w-0 truncate">{option.label}</span>
              </button>
            );
          })}
        </div>

        <DialogFooter className="flex gap-2 sm:justify-end">
          <Button type="button" variant="outline" className="px-4" disabled={saving} onClick={onClose}>Cancelar</Button>
          <Button type="button" className="px-4" disabled={saving || !selected} onClick={() => void submit()}>{saving ? "Movendo..." : "Mover aqui"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function DeleteFolderDialog({ folder, onClose, onConfirm }: { folder: Folder; onClose: () => void; onConfirm: () => Promise<boolean> }) {
  const [deleting, setDeleting] = useState(false);

  async function confirm() {
    setDeleting(true);
    await onConfirm();
    setDeleting(false);
    onClose();
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">Mover pasta para a lixeira</DialogTitle>
          <DialogDescription>
            &quot;{folder.name}&quot; e tudo o que está dentro dela vão para a lixeira por 30 dias. Quem recebeu acesso deixa de ver esse conteúdo.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex gap-2 sm:justify-end">
          <Button type="button" variant="outline" className="px-4" disabled={deleting} onClick={onClose}>Cancelar</Button>
          <Button type="button" variant="destructive" className="px-4" disabled={deleting} onClick={() => void confirm()}>{deleting ? "Movendo..." : "Mover para a lixeira"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
