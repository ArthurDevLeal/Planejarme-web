"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { IconCheck, IconCreditCard, IconLoader2 } from "@tabler/icons-react";
import { billingApi } from "@/api/resources";
import { Card } from "@/components/dashboard/card";
import { Button } from "@/components/ui/button";
import { SegmentedSwitch } from "@/components/ui/segmented-switch";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { useBilling } from "@/hooks/use-user";
import { formatBytes } from "@/lib/arquivos-helpers";
import { formatBRL } from "@/lib/referral";
import type { Billing, BillingInterval } from "@/schemas/dashboard/billing-schema";
import { ApiException } from "@/types/api";

const STATUS_TEXT: Record<string, string> = {
  active: "Assinatura ativa.",
  trialing: "Assinatura ativa.",
  past_due: "O último pagamento falhou. Estamos tentando de novo; atualize o cartão para não perder o Pro.",
  canceled: "Assinatura encerrada.",
  unpaid: "Assinatura suspensa por falta de pagamento.",
  incomplete: "Pagamento ainda não confirmado.",
};

const date = (iso: string) => new Date(iso).toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" });

function features(limits: Billing["limits"]["PRO"]) {
  return [
    `${formatBytes(limits.storageBytes)} de armazenamento`,
    `Arquivos de até ${formatBytes(limits.maxFileBytes)}`,
    limits.maxDisciplinesPerSemester === null ? "Disciplinas ilimitadas por semestre" : `Até ${limits.maxDisciplinesPerSemester} disciplinas por semestre`,
  ];
}

function FeatureList({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-col gap-1.5 text-sm">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2">
          <IconCheck className="mt-0.5 size-4 shrink-0 text-primary" stroke={2.2} aria-hidden />
          {item}
        </li>
      ))}
    </ul>
  );
}

/** Plano atual, assinatura do Pro (Stripe Checkout) e gestão da assinatura (Customer Portal). */
export function PlanCard() {
  const { billing, error, refetch } = useBilling();
  const params = useSearchParams();
  // ?assinar=monthly|yearly vem do botão "Assinar o Pro" da landing.
  const [interval, setInterval] = useState<BillingInterval>(params.get("assinar") === "monthly" ? "monthly" : "yearly");
  const [busy, setBusy] = useState(false);
  const checkout = params.get("checkout");

  useEffect(() => {
    if (checkout !== "sucesso") return;
    toast.add({ type: "success", title: "Pagamento recebido", description: "Seu plano Pro é liberado em instantes." });
    // O plano muda quando o webhook do Stripe chega, um pouco depois do retorno do checkout.
    const timer = window.setTimeout(() => void refetch(), 4000);
    return () => window.clearTimeout(timer);
  }, [checkout, refetch]);

  async function go(open: () => Promise<{ url: string }>) {
    setBusy(true);
    try {
      window.location.assign((await open()).url);
    } catch (err) {
      toast.add({ type: "error", title: "Não foi possível abrir a cobrança", description: err instanceof ApiException ? err.message : "Tente novamente em instantes." });
      setBusy(false);
    }
  }

  if (error) return null;
  if (!billing) {
    return (
      <Card aria-label="Plano e cobrança" aria-busy>
        <Skeleton className="h-7 w-40 rounded-xl" />
        <Skeleton className="h-28 w-full rounded-[22px]" />
      </Card>
    );
  }

  const pro = billing.plan === "PRO";
  const { monthlyCents, yearlyCents } = billing.prices;
  const spinner = busy ? <IconLoader2 className="animate-spin motion-reduce:animate-none" aria-hidden /> : null;

  return (
    <Card aria-label="Plano e cobrança">
      <Card.Header>
        <Card.Title>{pro ? "Plano Pro" : "Plano Gratuito"}</Card.Title>
        <Card.Description>
          {pro
            ? `${STATUS_TEXT[billing.subscriptionStatus ?? ""] ?? "Assinatura ativa."}${billing.currentPeriodEnd && billing.subscriptionStatus === "active" ? ` Próxima cobrança em ${date(billing.currentPeriodEnd)}.` : ""}`
            : "Tudo o que organiza o semestre é gratuito. O Pro aumenta o espaço e tira o limite de disciplinas."}
        </Card.Description>
      </Card.Header>

      {pro ? (
        <Card.Content className="flex flex-col gap-4">
          <FeatureList items={features(billing.limits.PRO)} />
          <div>
            <Button variant="outline" disabled={busy} onClick={() => void go(billingApi.portal)}>
              {spinner ?? <IconCreditCard />} Gerenciar assinatura
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">Trocar de plano, atualizar o cartão, baixar faturas ou cancelar. Ao cancelar, seus arquivos continuam guardados.</p>
        </Card.Content>
      ) : (
        <Card.Content className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-3 @lg/card:grid-cols-2">
            <div className="flex flex-col gap-3 rounded-[22px] bg-foreground/[0.035] p-4">
              <p className="text-sm font-semibold">Gratuito <span className="font-normal text-muted-foreground">· seu plano</span></p>
              <FeatureList items={features(billing.limits.FREE)} />
            </div>
            <div className="flex flex-col gap-3 rounded-[22px] bg-primary/[0.07] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold">Pro</p>
                <SegmentedSwitch
                  aria-label="Período de cobrança"
                  value={interval}
                  onValueChange={setInterval}
                  options={[{ value: "monthly", label: "Mensal" }, { value: "yearly", label: "Anual" }]}
                  className="min-h-10 bg-card"
                />
              </div>
              <p className="tabular-nums">
                <span className="text-2xl font-bold tracking-tight">{formatBRL(interval === "monthly" ? monthlyCents : yearlyCents)}</span>
                <span className="text-sm text-muted-foreground"> {interval === "monthly" ? "por mês" : "por ano"}</span>
              </p>
              {interval === "yearly" && (
                <p className="-mt-2 text-xs text-muted-foreground tabular-nums">Equivale a {formatBRL(Math.round(yearlyCents / 12))} por mês.</p>
              )}
              <FeatureList items={features(billing.limits.PRO)} />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button disabled={busy || !billing.checkoutAvailable} onClick={() => void go(() => billingApi.checkout(interval))}>
              {spinner} Assinar o Pro
            </Button>
            <p className="min-w-0 flex-1 text-xs text-muted-foreground">
              {billing.checkoutAvailable
                ? "Pagamento no cartão, pela página segura do Stripe. Sem período de teste; cancele quando quiser."
                : "A assinatura ainda não está disponível."}
            </p>
          </div>
        </Card.Content>
      )}
    </Card>
  );
}
