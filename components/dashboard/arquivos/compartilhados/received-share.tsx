"use client";

import { useCallback } from "react";
import Link from "next/link";
import { sharesApi } from "@/api/resources";
import { Dashboard } from "@/components/dashboard";
import { SmoothBox } from "@/components/ui/smooth-box";
import { IconChevronLeft } from "@tabler/icons-react";
import { SharedBrowser } from "./shared-browser";

const unavailable = <p className="py-12 text-center text-sm text-muted-foreground">Este compartilhamento não está mais disponível.</p>;

export function ReceivedShare({ id }: { id: string }) {
  const load = useCallback((folderId?: string) => sharesApi.readReceived(id, folderId), [id]);
  const sign = useCallback((fileId: string) => sharesApi.receivedFileUrl(id, fileId), [id]);

  return (
    <div className="flex min-h-0 w-full flex-col gap-4">
      <Dashboard.Header headerTitle="Compartilhado com você" />
      <Link href="/dashboard/arquivos/compartilhados" className="flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <IconChevronLeft className="size-4" aria-hidden /> Compartilhados
      </Link>
      <SmoothBox radius={28} lift innerClassName="p-5 sm:p-7">
        <SharedBrowser
          cacheKey={`recebido:${id}`}
          load={load}
          sign={sign}
          unavailable={unavailable}
          header={(content) => (
            <div className="min-w-0">
              <h3 className="text-lg font-semibold [overflow-wrap:anywhere]">{content.name}</h3>
              <p className="text-sm text-muted-foreground">Compartilhado por {content.ownerName}</p>
            </div>
          )}
        />
      </SmoothBox>
    </div>
  );
}
