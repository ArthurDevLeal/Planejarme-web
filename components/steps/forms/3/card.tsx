"use client";

import { Button } from "@/components/ui/button";
import { IconTrash } from "@tabler/icons-react";
import type { Shortcut } from "./types";

interface ShortcutCardProps {
  shortcut: Shortcut;
  onRemove: (id: string) => void;
}

export function ShortcutCard({ shortcut, onRemove }: ShortcutCardProps) {
  return (
    <article className="flex min-h-20 items-start justify-between gap-3 rounded-xl bg-card px-4 py-3">
      <div className="min-w-0">
        <h2 className="truncate text-xl font-bold leading-tight">{shortcut.name}</h2>
        <a
          href={shortcut.link}
          target="_blank"
          rel="noreferrer"
          className="mt-1 block truncate text-xs text-muted-foreground hover:underline"
        >
          {shortcut.link}
        </a>
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        aria-label={`Remover ${shortcut.name}`}
        onClick={() => onRemove(shortcut.id)}
        className="shrink-0 text-destructive hover:bg-destructive/10 hover:text-destructive"
      >
        <IconTrash className="size-3.5" />
      </Button>
    </article>
  );
}
