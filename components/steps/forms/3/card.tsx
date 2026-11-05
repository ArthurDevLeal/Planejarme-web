"use client";

import { Button } from "@/components/ui/button";
import { SmoothBox } from "@/components/ui/smooth-box";
import { IconTrash } from "@tabler/icons-react";
import type { Shortcut } from "./types";

interface ShortcutCardProps {
  shortcut: Shortcut;
  onRemove: (id: string) => void;
}

export function ShortcutCard({ shortcut, onRemove }: ShortcutCardProps) {
  return (
    <SmoothBox radius={18} border={0} borderTop="transparent" borderBottom="transparent" fill="var(--muted)">
      <article className="flex items-center justify-between gap-3 py-2.5 pr-3 pl-4">
        <div className="min-w-0">
          <h3 className="truncate text-base font-bold">{shortcut.name}</h3>
          <a
            href={shortcut.link}
            target="_blank"
            rel="noreferrer"
            className="block truncate text-xs text-muted-foreground hover:underline"
          >
            {shortcut.link}
          </a>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={`Remover ${shortcut.name}`}
          onClick={() => onRemove(shortcut.id)}
          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          <IconTrash className="size-4" />
        </Button>
      </article>
    </SmoothBox>
  );
}
