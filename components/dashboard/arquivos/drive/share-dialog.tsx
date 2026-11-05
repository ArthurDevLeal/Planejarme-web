"use client";

import { useState } from "react";
import { useSWRConfig } from "swr";
import { invalidateResource } from "@/api/invalidate";
import { sharesApi } from "@/api/resources";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SegmentedSwitch } from "@/components/ui/segmented-switch";
import { toast } from "@/components/ui/toast";
import type { MyShares, ShareExpiry, ShareTarget } from "@/schemas/dashboard/share-schema";
import { isExpired } from "@/lib/drive-helpers";
import { IconCheck, IconCopy, IconX } from "@tabler/icons-react";

const EXPIRY_OPTIONS: { value: ShareExpiry; label: string }[] = [
  { value: "1h", label: "1 hora" },
  { value: "1d", label: "1 dia" },
  { value: "7d", label: "7 dias" },
  { value: "30d", label: "30 dias" },
];

export function formatExpiry(expiresAt: string) {
  return new Date(expiresAt).toLocaleString("pt-BR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

function errorText(error: unknown, fallback: string) {
  return error instanceof Error && error.message ? error.message : fallback;
}

interface ShareDialogProps {
  target: ShareTarget | null;
  shares: MyShares | undefined;
  onClose: () => void;
}

export function ShareDialog({ target, shares, onClose }: ShareDialogProps) {
  return (
    <Dialog open={target !== null} onOpenChange={(open) => !open && onClose()}>
      {target && (
        <DialogContent className="sm:max-w-lg">
          <SharePanel key={`${target.kind}:${target.id}`} target={target} shares={shares} />
        </DialogContent>
      )}
    </Dialog>
  );
}

function SharePanel({ target, shares }: { target: ShareTarget; shares: MyShares | undefined }) {
  const { mutate } = useSWRConfig();
  const sameTarget = (item: { target: ShareTarget }) => item.target.kind === target.kind && item.target.id === target.id;
  const link = shares?.links.find(sameTarget);
  const invites = shares?.invites.filter(sameTarget) ?? [];
  const live = link !== undefined && !isExpired(link.expiresAt);

  const [expiry, setExpiry] = useState<ShareExpiry>("7d");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const url = link && typeof window !== "undefined" ? `${window.location.origin}/compartilhado/${link.token}` : "";

  async function run(action: () => Promise<unknown>, failure: string) {
    setBusy(true);
    try {
      await action();
      await invalidateResource("shares", mutate);
      return true;
    } catch (error) {
      toast.add({ type: "error", title: failure, description: errorText(error, "Tente novamente.") });
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.add({ type: "error", title: "Não foi possível copiar", description: "Selecione o link e copie manualmente." });
    }
  }

  async function saveLink(next: ShareExpiry) {
    setExpiry(next);
    if (live) await run(() => sharesApi.saveLink(target, next), "Não foi possível mudar o prazo");
  }

  async function createLink() {
    await run(() => sharesApi.saveLink(target, expiry), "Não foi possível criar o link");
  }

  async function invite(event: React.FormEvent) {
    event.preventDefault();
    const address = email.trim();
    if (!address) return;
    if (await run(() => sharesApi.invite(target, address), "Não foi possível convidar")) {
      setEmail("");
      toast.add({ title: "Convite enviado", description: `${address} recebeu o acesso.` });
    }
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle className="text-lg font-semibold">Compartilhar</DialogTitle>
        <DialogDescription className="truncate">{target.name}</DialogDescription>
      </DialogHeader>

      <section aria-labelledby="share-link" className="flex min-w-0 flex-col gap-3">
        <div>
          <h3 id="share-link" className="text-sm font-semibold">Link temporário</h3>
          <p className="text-xs text-muted-foreground">Quem tiver o link pode ver e baixar, sem precisar de conta.</p>
        </div>

        <SegmentedSwitch aria-label="Duração do link" value={expiry} onValueChange={(value) => void saveLink(value)} options={EXPIRY_OPTIONS} />

        {live ? (
          <>
            <div className="flex min-w-0 gap-2">
              <Input aria-label="Link de compartilhamento" readOnly value={url} onFocus={(event) => event.target.select()} className="min-w-0 flex-1 text-xs" />
              <Button type="button" className="px-4" onClick={() => void copy(url)}>
                {copied ? <IconCheck className="size-4" aria-hidden /> : <IconCopy className="size-4" aria-hidden />}
                {copied ? "Copiado" : "Copiar"}
              </Button>
            </div>
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs text-muted-foreground">Expira em {formatExpiry(link.expiresAt)}</p>
              <Button type="button" variant="ghost" size="sm" className="shrink-0 text-destructive hover:bg-destructive/10 hover:text-destructive" disabled={busy} onClick={() => void run(() => sharesApi.revokeLink(link.id), "Não foi possível revogar")}>
                Revogar link
              </Button>
            </div>
          </>
        ) : (
          <Button type="button" className="w-fit px-5" disabled={busy} onClick={() => void createLink()}>
            {link ? "Gerar novo link" : "Criar link"}
          </Button>
        )}
      </section>

      <section aria-labelledby="share-people" className="flex min-w-0 flex-col gap-3 border-t border-foreground/[0.06] pt-5">
        <div>
          <h3 id="share-people" className="text-sm font-semibold">Pessoas</h3>
          <p className="text-xs text-muted-foreground">O item aparece em Compartilhados para quem entrar com este e-mail.</p>
        </div>

        <form onSubmit={(event) => void invite(event)} className="flex min-w-0 gap-2">
          <Label htmlFor="share-email" className="sr-only">E-mail da pessoa</Label>
          <Input id="share-email" type="email" required autoComplete="off" spellCheck={false} placeholder="nome@exemplo.com" value={email} onChange={(event) => setEmail(event.target.value)} className="min-w-0 flex-1" />
          <Button type="submit" variant="secondary" className="px-4" disabled={busy || !email.trim()}>Convidar</Button>
        </form>

        {invites.length > 0 && (
          <ul className="flex flex-col">
            {invites.map((item) => (
              <li key={item.id} className="flex min-h-10 items-center justify-between gap-2">
                <span className="min-w-0 truncate text-sm">{item.email}</span>
                <Button type="button" variant="ghost" size="icon-sm" className="text-muted-foreground" aria-label={`Remover acesso de ${item.email}`} disabled={busy} onClick={() => void run(() => sharesApi.revokeInvite(item.id), "Não foi possível remover")}>
                  <IconX className="size-4" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
