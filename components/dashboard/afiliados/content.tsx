"use client";

import { useState } from "react";
import { IconCheck, IconCopy } from "@tabler/icons-react";
import { affiliatesApi } from "@/api/resources";
import { Card } from "@/components/dashboard/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { useAffiliate } from "@/hooks/use-user";
import { formatBRL } from "@/lib/referral";
import { cn } from "@/lib/utils";
import type { CommissionStatus } from "@/schemas/dashboard/billing-schema";
import { ApiException } from "@/types/api";

export const COMMISSION_LABEL: Record<CommissionStatus, { text: string; className: string }> = {
  PENDING: { text: "Em carência", className: "bg-foreground/[0.06] text-muted-foreground" },
  AVAILABLE: { text: "A receber", className: "bg-affirmative/12 text-affirmative" },
  PAID: { text: "Paga", className: "bg-primary/10 text-primary" },
  CANCELED: { text: "Cancelada", className: "bg-destructive/12 text-[#C62F35]" },
  FROZEN: { text: "Congelada", className: "bg-[#F08A00]/14 text-[#9A5300]" },
};

export const day = (iso: string) => new Date(iso).toLocaleDateString("pt-BR", { day: "numeric", month: "short", year: "numeric" });

export function StatusBadge({ status }: { status: CommissionStatus }) {
  const label = COMMISSION_LABEL[status];
  return <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold", label.className)}>{label.text}</span>;
}

function Well({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-1 rounded-[22px] bg-foreground/[0.035] p-4">
      <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
      <dd className="text-2xl font-bold tracking-tight tabular-nums">{value}</dd>
      {hint && <dd className="text-xs text-muted-foreground">{hint}</dd>}
    </div>
  );
}

export function AffiliateContent() {
  const { affiliate, error, refetch } = useAffiliate();
  const [joining, setJoining] = useState(false);
  const [copied, setCopied] = useState(false);

  if (error) return <p role="alert" className="rounded-3xl bg-destructive/10 px-5 py-3 text-sm text-destructive">{error.message}</p>;
  if (!affiliate) {
    return (
      <Card aria-label="Programa de afiliados" aria-busy>
        <Skeleton className="h-7 w-56 rounded-xl" />
        <Skeleton className="h-24 w-full rounded-[22px]" />
      </Card>
    );
  }

  const terms = `Você recebe ${affiliate.commissionPct}% de cada pagamento de quem assinar o Pro pelo seu link, enquanto a assinatura durar. Cada comissão fica disponível ${affiliate.holdDays} dias depois do pagamento e é paga por Pix.`;

  if (affiliate.status === "BLOCKED") {
    return (
      <Card aria-label="Programa de afiliados">
        <Card.Header>
          <Card.Title>Conta de afiliado suspensa</Card.Title>
          <Card.Description>Seu link de indicação está desativado no momento.</Card.Description>
        </Card.Header>
      </Card>
    );
  }

  if (affiliate.status === "NONE") {
    async function join() {
      setJoining(true);
      try {
        await refetch(await affiliatesApi.join(), { revalidate: false });
      } catch (err) {
        toast.add({ type: "error", title: "Não foi possível criar seu link", description: err instanceof ApiException ? err.message : "Tente novamente." });
      } finally {
        setJoining(false);
      }
    }
    return (
      <Card aria-label="Programa de afiliados">
        <Card.Header>
          <Card.Title>Indique o Planejar.me</Card.Title>
          <Card.Description>{terms}</Card.Description>
        </Card.Header>
        <div>
          <Button disabled={joining} onClick={() => void join()}>{joining ? "Criando seu link…" : "Quero meu link de indicação"}</Button>
        </div>
      </Card>
    );
  }

  async function copy(link: string) {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.add({ type: "error", title: "Não foi possível copiar", description: "Selecione o link e copie manualmente." });
    }
  }
  const total = (status: CommissionStatus) => formatBRL(affiliate.totals[status] ?? 0);

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <Card aria-label="Seu link de indicação">
        <Card.Header>
          <Card.Title>Seu link de indicação</Card.Title>
          <Card.Description>{terms}</Card.Description>
        </Card.Header>
        <div className="flex flex-col gap-2 @md/card:flex-row">
          <Input readOnly value={affiliate.link} aria-label="Link de indicação" onFocus={(event) => event.currentTarget.select()} className="min-w-0 flex-1" />
          <Button variant="outline" onClick={() => void copy(affiliate.link)}>
            {copied ? <IconCheck /> : <IconCopy />} {copied ? "Copiado" : "Copiar link"}
          </Button>
        </div>
        <span role="status" className="sr-only">{copied ? "Link copiado" : ""}</span>
        <dl className="grid grid-cols-1 gap-3 @md/card:grid-cols-2 @3xl/card:grid-cols-4">
          <Well label="Indicados" value={String(affiliate.referrals.length)} hint="Contas criadas pelo seu link" />
          <Well label="A receber" value={total("AVAILABLE")} hint="Já passou da carência" />
          <Well label="Em carência" value={total("PENDING")} hint={`Libera ${affiliate.holdDays} dias após o pagamento`} />
          <Well label="Já pago" value={total("PAID")} />
        </dl>
      </Card>

      <div className="grid grid-cols-1 items-start gap-5 @5xl/dashboard:grid-cols-2">
        <Card aria-label="Comissões">
          <Card.Header><Card.Title>Comissões</Card.Title></Card.Header>
          {affiliate.commissions.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhuma comissão ainda. Ela aparece quando um indicado paga a assinatura.</p>
          ) : (
            <ul className="flex flex-col">
              {affiliate.commissions.map((commission) => (
                <li key={commission.id} className="flex items-center justify-between gap-3 border-t border-foreground/[0.06] py-3 first:border-t-0">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold tabular-nums">{formatBRL(commission.amountCents)}</p>
                    <p className="text-xs text-muted-foreground">
                      {commission.status === "PENDING" ? `Disponível em ${day(commission.availableAt)}` : commission.paidAt ? `Paga em ${day(commission.paidAt)}` : `Gerada em ${day(commission.createdAt)}`}
                    </p>
                  </div>
                  <StatusBadge status={commission.status} />
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card aria-label="Indicados">
          <Card.Header><Card.Title>Indicados</Card.Title></Card.Header>
          {affiliate.referrals.length === 0 ? (
            <p className="text-sm text-muted-foreground">Ninguém criou conta pelo seu link ainda.</p>
          ) : (
            <ul className="flex flex-col">
              {affiliate.referrals.map((referral, index) => (
                <li key={index} className="flex items-center justify-between gap-3 border-t border-foreground/[0.06] py-3 first:border-t-0">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{referral.name}</p>
                    <p className="text-xs text-muted-foreground">Entrou em {day(referral.createdAt)}</p>
                  </div>
                  <span className="shrink-0 text-xs font-medium text-muted-foreground">{referral.plan === "PRO" ? "Assinante Pro" : "Plano gratuito"}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
