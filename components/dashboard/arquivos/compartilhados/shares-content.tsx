"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSWRConfig } from "swr";
import { invalidateResource } from "@/api/invalidate";
import { routes } from "@/api/routes";
import { sharesApi } from "@/api/resources";
import { Dashboard } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import { MenuItem } from "@/components/ui/menu";
import { SegmentedSwitch } from "@/components/ui/segmented-switch";
import { SmoothBox } from "@/components/ui/smooth-box";
import { toast } from "@/components/ui/toast";
import { useApiQuery } from "@/hooks/use-api";
import { formatMaterialDate } from "@/lib/arquivos-helpers";
import { isExpired } from "@/lib/drive-helpers";
import type { ShareTarget } from "@/schemas/dashboard/share-schema";
import { IconBook2, IconFile, IconFolderFilled, IconUserMinus } from "@tabler/icons-react";
import { formatExpiry } from "../drive/share-dialog";
import { ItemMenu } from "../drive/folder-tile";
import { useArquivosContext } from "../visao-geral/context";

const TARGET_ICON = { material: IconFile, folder: IconFolderFilled, discipline: IconBook2 };

function Received() {
  const { data, error, isLoading } = useApiQuery(routes.shares.received, sharesApi.received);
  const { mutate } = useSWRConfig();

  async function leave(id: string) {
    try {
      await sharesApi.leaveReceived(id);
      await invalidateResource("shares", mutate);
    } catch {
      toast.add({ type: "error", title: "Não foi possível remover", description: "Tente novamente." });
    }
  }

  if (error) return <p role="alert" className="py-10 text-center text-sm text-destructive">{error.message}</p>;
  if (isLoading && !data) return <p role="status" className="py-10 text-center text-sm text-muted-foreground">Carregando...</p>;
  if (!data?.length) {
    return <p className="py-10 text-center text-sm text-muted-foreground">Quando alguém compartilhar um arquivo com o seu e-mail, ele aparece aqui.</p>;
  }

  return (
    <ul className="-mx-2 flex flex-col">
      {data.map((share) => {
        const Icon = TARGET_ICON[share.target.kind];
        return (
          <li key={share.id} className="relative flex min-w-0 items-center gap-3 rounded-2xl px-2 py-2 transition-colors hover:bg-foreground/[0.03]">
            <Icon className="size-6 shrink-0 text-muted-foreground" aria-hidden />
            <Link href={`/dashboard/arquivos/compartilhados/${encodeURIComponent(share.id)}`} className="min-w-0 flex-1 after:absolute after:inset-0 after:rounded-2xl">
              <span className="block truncate text-sm font-medium">{share.target.name}</span>
              <span className="block truncate text-xs text-muted-foreground">{share.ownerName}, em {formatMaterialDate(share.createdAt)}</span>
            </Link>
            <div className="relative z-10 shrink-0">
              <ItemMenu name={share.target.name}>
                <MenuItem onClick={() => void leave(share.id)}><IconUserMinus stroke={1.6} /> Remover da minha lista</MenuItem>
              </ItemMenu>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function SharedByMe() {
  const { shares, drive } = useArquivosContext();

  const rows = useMemo(() => {
    const byTarget = new Map<string, { target: ShareTarget; expiresAt?: string; people: number }>();
    const entry = (target: ShareTarget) => {
      const key = `${target.kind}:${target.id}`;
      const row = byTarget.get(key) ?? { target, people: 0 };
      byTarget.set(key, row);
      return row;
    };
    for (const link of shares?.links ?? []) entry(link.target).expiresAt = link.expiresAt;
    for (const invite of shares?.invites ?? []) entry(invite.target).people += 1;
    return [...byTarget.values()];
  }, [shares]);

  if (rows.length === 0) {
    return <p className="py-10 text-center text-sm text-muted-foreground">Você ainda não compartilhou nada. Use o menu de um arquivo ou pasta para começar.</p>;
  }

  return (
    <ul className="-mx-2 flex flex-col">
      {rows.map(({ target, expiresAt, people }) => {
        const Icon = TARGET_ICON[target.kind];
        const expired = expiresAt !== undefined && isExpired(expiresAt);
        const details = [
          expiresAt && (expired ? "Link expirado" : `Link até ${formatExpiry(expiresAt)}`),
          people > 0 && `${people} ${people === 1 ? "pessoa" : "pessoas"}`,
        ].filter(Boolean).join(", ");
        return (
          <li key={`${target.kind}:${target.id}`} className="flex min-w-0 items-center gap-3 rounded-2xl px-2 py-2">
            <Icon className="size-6 shrink-0 text-muted-foreground" aria-hidden />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium">{target.name}</span>
              <span className="block truncate text-xs text-muted-foreground">{details}</span>
            </span>
            <Button type="button" variant="outline" size="sm" className="shrink-0" onClick={() => drive.share(target)}>Gerenciar</Button>
          </li>
        );
      })}
    </ul>
  );
}

export function SharesContent() {
  const [tab, setTab] = useState<"received" | "mine">("received");

  return (
    <div className="flex min-h-0 w-full flex-col gap-4">
      <Dashboard.Header headerTitle="Compartilhados" message="O que recebeu de outras pessoas e o que você deixou aberto" />
      <SegmentedSwitch
        aria-label="Filtrar compartilhamentos"
        className="w-full max-w-xs"
        value={tab}
        onValueChange={setTab}
        options={[{ value: "received", label: "Comigo" }, { value: "mine", label: "Por mim" }]}
      />
      <SmoothBox radius={28} lift innerClassName="p-5 sm:p-7">
        {tab === "received" ? <Received /> : <SharedByMe />}
      </SmoothBox>
    </div>
  );
}
