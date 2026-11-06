"use client";

import { Button } from "@/components/ui/button";
import { Menu, MenuContent, MenuTrigger } from "@/components/ui/menu";
import { cn } from "@/lib/utils";
import { IconDots, IconFolderFilled, IconUsers } from "@tabler/icons-react";
import Link from "next/link";
import type { ComponentProps, CSSProperties, MouseEvent, ReactNode } from "react";

interface FolderTileProps {
  href: string;
  name: string;
  detail: string;
  shared?: boolean;
  /** Cor da disciplina, a mesma do calendário. Pasta livre fica branca. */
  tone?: { bg: string; ink: string };
  menu?: ReactNode;
}

/** Pastas só mudam a URL: tudo já está no cache do navegador, então não há o que esperar do servidor. */
export function DriveLink({ onClick, ...props }: ComponentProps<typeof Link> & { href: string }) {
  function open(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    // Ctrl+clique, botão do meio e afins continuam abrindo em outra aba.
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    window.history.pushState(null, "", props.href);
    document.querySelector("[data-dashboard-scroll]")?.scrollTo({ top: 0 });
  }
  return <Link {...props} prefetch={false} onClick={open} />;
}

export function ItemMenu({ name, children }: { name: string; children: ReactNode }) {
  return (
    <Menu>
      <MenuTrigger render={<Button type="button" variant="ghost" size="icon-lg" className="size-11 text-muted-foreground md:size-9" aria-label={`Ações de ${name}`} />}>
        <IconDots className="size-4.5" stroke={1.6} />
      </MenuTrigger>
      <MenuContent>{children}</MenuContent>
    </Menu>
  );
}

export function FolderTile({ href, name, detail, shared, tone, menu }: FolderTileProps) {
  const style: CSSProperties | undefined = tone ? { backgroundColor: tone.bg, color: tone.ink } : undefined;

  return (
    <div style={style} className={cn("relative flex min-w-0 items-center gap-3 rounded-2xl px-3.5 py-3 transition-[filter] max-md:py-2.5 hover:brightness-[0.98]", !tone && "bg-card")}>
      <IconFolderFilled className={cn("size-6 shrink-0", !tone && "text-muted-foreground")} aria-hidden />
      <DriveLink href={href} className="min-w-0 flex-1 after:absolute after:inset-0 after:rounded-2xl">
        <span className="block truncate text-sm font-semibold" title={name}>{name}</span>
        <span className={cn("flex items-center gap-1 text-xs", tone ? "opacity-85" : "text-muted-foreground")}>
          {shared && <IconUsers className="size-3.5" stroke={1.8} role="img" aria-label="Compartilhada" />}
          <span className="truncate">{detail}</span>
        </span>
      </DriveLink>
      {menu && <div className="relative z-10 -my-2 -mr-1.5 shrink-0" style={tone ? { color: tone.ink } : undefined}>{menu}</div>}
    </div>
  );
}
