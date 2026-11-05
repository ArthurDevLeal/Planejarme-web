"use client";

import type { AsyncCardProps } from "../../card-state";
import { ResourceSkeleton } from "../../skeletons/files";
import { Dashboard } from "@/components/dashboard";
import { formatDomain } from "@/lib/arquivos-helpers";
import { IconLink } from "@tabler/icons-react";
import Link from "next/link";
import { useArquivosContext } from "./context";

const VISIBLE = 4;

export function ResourceLinks(state: AsyncCardProps) {
  const { filteredResourceLinks, openMaterial } = useArquivosContext();

  if (filteredResourceLinks.length === 0) return null;

  return (
    <Dashboard.Card {...state} requestKey="resources" skeleton={<ResourceSkeleton title="Links rápidos" subject="Geral" />}>
      <Dashboard.Card.Header className="flex-row items-baseline justify-between gap-3">
        <Dashboard.Card.Title>Links rápidos</Dashboard.Card.Title>
        {filteredResourceLinks.length > VISIBLE && (
          <Link href="/dashboard/arquivos/atalhos" className="text-xs font-medium text-primary hover:underline">Ver todos</Link>
        )}
      </Dashboard.Card.Header>
      <Dashboard.Card.Content className="-mx-2 flex flex-col">
        {filteredResourceLinks.slice(0, VISIBLE).map((link) => (
          <button key={link.id} type="button" onClick={() => openMaterial(link)} className="flex min-h-11 min-w-0 items-center gap-3 rounded-2xl px-2 py-1.5 text-left transition-colors hover:bg-foreground/[0.03]">
            <IconLink className="size-5 shrink-0 text-muted-foreground" stroke={1.6} aria-hidden />
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium">{link.title}</span>
              <span className="block truncate text-xs text-muted-foreground">{link.discipline?.name ?? formatDomain(link.url) ?? "Geral"}</span>
            </span>
          </button>
        ))}
      </Dashboard.Card.Content>
    </Dashboard.Card>
  );
}
