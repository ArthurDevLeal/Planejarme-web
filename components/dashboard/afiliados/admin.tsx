"use client";

import { useState } from "react";
import useSWR from "swr";
import { adminApi } from "@/api/resources";
import { routes } from "@/api/routes";
import { Card } from "@/components/dashboard/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { SegmentedSwitch } from "@/components/ui/segmented-switch";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { formatBRL } from "@/lib/referral";
import type { AdminAffiliate, CommissionStatus } from "@/schemas/dashboard/billing-schema";
import { ApiException } from "@/types/api";
import { day, StatusBadge } from "./content";

const FILTERS: { value: CommissionStatus; label: string }[] = [
  { value: "AVAILABLE", label: "A pagar" },
  { value: "FROZEN", label: "Congeladas" },
  { value: "PENDING", label: "Em carência" },
  { value: "PAID", label: "Pagas" },
  { value: "CANCELED", label: "Canceladas" },
];

/** Admin de afiliados: só abre para e-mails de ADMIN_EMAILS (a API devolve 403 para os demais). */
export function AffiliateAdmin() {
  const [filter, setFilter] = useState<CommissionStatus>("AVAILABLE");
  const affiliates = useSWR(routes.admin.affiliates, adminApi.affiliates);
  const commissions = useSWR(routes.admin.commissions(filter), adminApi.commissions);
  const [blocking, setBlocking] = useState<AdminAffiliate | null>(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  async function run(action: () => Promise<unknown>, done: string) {
    setBusy(true);
    try {
      await action();
      await Promise.all([affiliates.mutate(), commissions.mutate()]);
      toast.add({ type: "success", title: done });
      return true;
    } catch (err) {
      toast.add({ type: "error", title: "Não foi possível concluir", description: err instanceof ApiException ? err.message : "Tente novamente." });
      return false;
    } finally {
      setBusy(false);
    }
  }

  const failure = affiliates.error ?? commissions.error;
  if (failure) {
    return (
      <p role="alert" className="rounded-3xl bg-destructive/10 px-5 py-3 text-sm text-destructive">
        {failure instanceof ApiException && failure.status === 403 ? "Esta área é só para administradores." : "Não foi possível carregar os afiliados."}
      </p>
    );
  }

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <Card aria-label="Afiliados">
        <Card.Header>
          <Card.Title>Afiliados</Card.Title>
          <Card.Description>Bloquear desativa o link, impede comissões novas e congela as não pagas. As assinaturas dos indicados não mudam.</Card.Description>
        </Card.Header>
        {!affiliates.data ? (
          <Skeleton className="h-24 w-full rounded-[22px]" />
        ) : affiliates.data.length === 0 ? (
          <p className="text-sm text-muted-foreground">Ninguém entrou no programa ainda.</p>
        ) : (
          <ul className="flex flex-col">
            {affiliates.data.map((affiliate) => {
              const blocked = affiliate.affiliateStatus === "BLOCKED";
              return (
                <li key={affiliate.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-foreground/[0.06] py-3 first:border-t-0">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{affiliate.name} <span className="font-normal text-muted-foreground">· {affiliate.email}</span></p>
                    <p className="text-xs text-muted-foreground tabular-nums">
                      Código {affiliate.referralCode} · {affiliate.referralCount} indicados · a pagar {formatBRL(affiliate.totals.AVAILABLE ?? 0)} · congelado {formatBRL(affiliate.totals.FROZEN ?? 0)} · pago {formatBRL(affiliate.totals.PAID ?? 0)}
                    </p>
                    {blocked && (
                      <p className="text-xs text-[#C62F35]">
                        Bloqueado{affiliate.affiliateBlockedAt ? ` em ${day(affiliate.affiliateBlockedAt)}` : ""}: {affiliate.affiliateBlockReason}
                      </p>
                    )}
                  </div>
                  {blocked ? (
                    <Button variant="outline" size="sm" disabled={busy} onClick={() => void run(() => adminApi.unblock(affiliate.id), "Afiliado desbloqueado")}>Desbloquear</Button>
                  ) : (
                    <Button variant="destructive" size="sm" disabled={busy} onClick={() => { setReason(""); setBlocking(affiliate); }}>Bloquear</Button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <Card aria-label="Comissões">
        <Card.Header>
          <Card.Title>Comissões</Card.Title>
          <Card.Description>O pagamento é feito por Pix, fora do sistema. Marque como paga depois de transferir.</Card.Description>
        </Card.Header>
        <SegmentedSwitch aria-label="Filtrar comissões" value={filter} onValueChange={setFilter} options={FILTERS} className="self-start" />
        {!commissions.data ? (
          <Skeleton className="h-24 w-full rounded-[22px]" />
        ) : commissions.data.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nenhuma comissão neste estado.</p>
        ) : (
          <ul className="flex flex-col">
            {commissions.data.map((commission) => (
              <li key={commission.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-foreground/[0.06] py-3 first:border-t-0">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold tabular-nums">{formatBRL(commission.amountCents)} <span className="font-normal text-muted-foreground">para {commission.affiliate.name} ({commission.affiliate.email})</span></p>
                  <p className="truncate text-xs text-muted-foreground">
                    Indicado: {commission.referredUser?.email ?? "conta apagada"} · gerada em {day(commission.createdAt)} · disponível em {day(commission.availableAt)}
                  </p>
                </div>
                <StatusBadge status={commission.status} />
                {(commission.status === "AVAILABLE" || commission.status === "FROZEN") && (
                  <Button size="sm" disabled={busy} onClick={() => void run(() => adminApi.pay(commission.id), "Comissão marcada como paga")}>Marcar como paga</Button>
                )}
                {["PENDING", "AVAILABLE", "FROZEN"].includes(commission.status) && (
                  <Button variant="ghost" size="sm" disabled={busy} onClick={() => void run(() => adminApi.cancel(commission.id), "Comissão cancelada")}>Cancelar</Button>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Dialog open={blocking !== null} onOpenChange={(open) => !open && setBlocking(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Bloquear {blocking?.name}</DialogTitle>
            <DialogDescription>O motivo fica no histórico e só administradores veem. O afiliado verá apenas &quot;conta suspensa&quot;.</DialogDescription>
          </DialogHeader>
          <form
            className="flex flex-col gap-4"
            onSubmit={async (event) => {
              event.preventDefault();
              if (blocking && (await run(() => adminApi.block(blocking.id, reason), "Afiliado bloqueado"))) setBlocking(null);
            }}
          >
            <label htmlFor="block-reason" className="text-sm font-medium">Motivo do bloqueio</label>
            <Input id="block-reason" value={reason} onChange={(event) => setReason(event.target.value)} minLength={3} maxLength={500} required autoFocus />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setBlocking(null)}>Voltar</Button>
              <Button type="submit" variant="destructive" disabled={busy || reason.trim().length < 3}>Bloquear afiliado</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
