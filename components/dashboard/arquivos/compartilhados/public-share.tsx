"use client";

import { useCallback } from "react";
import Link from "next/link";
import useSWR from "swr";
import { publicSharesApi } from "@/api/resources";
import { Logo } from "@/components/ui/logo";
import { SkySplit } from "@/components/ui/sky-shader";
import type { SharedContent } from "@/schemas/dashboard/share-schema";
import { IconLinkOff } from "@tabler/icons-react";
import { formatExpiry } from "../drive/share-dialog";
import { SharedBrowser } from "./shared-browser";

function Header(content: SharedContent) {
  return (
    <header className="min-w-0">
      <h1 className="text-2xl font-bold tracking-tight [overflow-wrap:anywhere] sm:text-3xl">{content.name}</h1>
    </header>
  );
}

const unavailable = (
  <div className="flex flex-col gap-2">
    <IconLinkOff className="size-8 text-muted-foreground" stroke={1.5} aria-hidden />
    <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Este link não existe mais ou expirou</h1>
    <p className="text-sm text-muted-foreground">Peça um novo link para quem compartilhou com você.</p>
  </div>
);

export function PublicShare({ token }: { token: string }) {
  const cacheKey = `publico:${token}`;
  const load = useCallback((folderId?: string) => publicSharesApi.read(token, folderId), [token]);
  const sign = useCallback((fileId: string) => publicSharesApi.fileUrl(token, fileId), [token]);
  // Mesma chave da raiz no SharedBrowser: o SWR faz uma requisição só.
  const { data } = useSWR([cacheKey, ""], () => load(), { revalidateOnFocus: false, shouldRetryOnError: false });

  return (
    <SkySplit
      fitViewport
      title={data ? `${data.ownerName} compartilhou isto com você.` : undefined}
      subtitle={data?.expiresAt ? `Disponível até ${formatExpiry(data.expiresAt)}, sem precisar de conta.` : undefined}
    >
      <main className="flex min-h-0 min-w-0 flex-col px-3 py-4 sm:px-8 lg:px-10 lg:py-6 xl:px-16">
        <Link href="/" aria-label="Planejar.me" className="hidden w-fit lg:block"><Logo size="xs" variant="compact" /></Link>
        <div className="scrollbar-none -mx-2 flex min-h-0 flex-1 flex-col overflow-y-auto px-2 py-6">
          <div className="my-auto w-full">
            <SharedBrowser cacheKey={cacheKey} load={load} sign={sign} header={Header} unavailable={unavailable} />
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          Organize seu semestre no <Link href="/" className="text-primary hover:underline">Planejar.me</Link>
        </p>
      </main>
    </SkySplit>
  );
}
