"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { IconCheck, IconLoader2 } from "@tabler/icons-react";
import { billingApi } from "@/api/resources";
import { Card } from "@/components/dashboard/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { SegmentedSwitch } from "@/components/ui/segmented-switch";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { useBilling } from "@/hooks/use-user";
import { formatBytes } from "@/lib/arquivos-helpers";
import { formatBRL } from "@/lib/referral";
import type { Billing, BillingInterval } from "@/schemas/dashboard/billing-schema";
import { ApiException } from "@/types/api";

const date = (iso: string) => new Date(iso).toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" });

function statusText({ subscriptionStatus, currentPeriodEnd }: Billing) {
  const until = currentPeriodEnd ? date(currentPeriodEnd) : null;
  if (subscriptionStatus === "CANCELED") return until ? `Assinatura cancelada. O Pro continua até ${until}.` : "Assinatura cancelada.";
  if (subscriptionStatus === "PAST_DUE") return "O último pagamento não foi confirmado. Estamos tentando de novo; o Pro continua enquanto isso.";
  return until ? `Assinatura ativa. Próxima cobrança em ${until}.` : "Assinatura ativa.";
}

const METHOD_TEXT: Record<string, string> = { PIX: "Pix", CARD: "cartão" };
export const methodsText = (methods: string[]) => methods.map((m) => METHOD_TEXT[m] ?? m).join(" ou ");

export function features(limits: Billing["limits"]["PRO"]) {
  // Sem espaço = sem central de arquivos (é o caso do gratuito).
  const files = limits.storageBytes > 0
    ? ["Central de arquivos: envios, pastas, atalhos e compartilhamento", `${formatBytes(limits.storageBytes)} de armazenamento`, `Arquivos de até ${formatBytes(limits.maxFileBytes)}`]
    : [];
  return [
    ...(limits.quizzesPerMonth ? [`${limits.quizzesPerMonth} simulados com IA por mês`] : []),
    ...files,
    limits.maxDisciplinesPerSemester === null ? "Disciplinas ilimitadas por semestre" : `Até ${limits.maxDisciplinesPerSemester} disciplinas por semestre`,
  ];
}

export function FeatureList({ items }: { items: string[] }) {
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

/** Plano atual, assinatura do Pro (checkout da Abacate Pay) e cancelamento da renovação. */
export function PlanCard() {
  const { billing, error, refetch } = useBilling();
  const params = useSearchParams();
  // ?assinar=monthly|yearly vem do botão "Assinar o Pro" da landing.
  const [interval, setInterval] = useState<BillingInterval>(params.get("assinar") === "monthly" ? "monthly" : "yearly");
  const [busy, setBusy] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const checkout = params.get("checkout");

  useEffect(() => {
    if (checkout !== "sucesso") return;
    toast.add({ type: "success", title: "Pagamento recebido", description: "Seu plano Pro é liberado em instantes." });
    // O plano muda quando o webhook da Abacate Pay chega, um pouco depois do retorno do checkout.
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

  async function cancel() {
    setBusy(true);
    try {
      const { currentPeriodEnd } = await billingApi.cancel();
      toast.add({ type: "success", title: "Assinatura cancelada", description: currentPeriodEnd ? `O Pro continua até ${date(currentPeriodEnd)} e não haverá nova cobrança.` : "Não haverá nova cobrança." });
      setConfirmCancel(false);
      await refetch();
    } catch (err) {
      toast.add({ type: "error", title: "Não foi possível cancelar", description: err instanceof ApiException ? err.message : "Tente novamente em instantes." });
    } finally {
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

  const trial = billing.trialActive === true;
  const pro = billing.plan === "PRO" && !trial;
  const { monthlyCents, yearlyCents } = billing.prices;
  const spinner = busy ? <IconLoader2 className="animate-spin motion-reduce:animate-none" aria-hidden /> : null;

  return (
    <Card aria-label="Plano e cobrança">
      <Card.Header>
        <Card.Title>{trial ? "Teste grátis do Pro" : pro ? "Plano Pro" : "Plano Gratuito"}</Card.Title>
        <Card.Description>
          {trial
            ? `Teste grátis do Pro${billing.trialEndsAt ? ` até ${new Date(billing.trialEndsAt).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}` : ""}. Depois, a conta volta ao plano gratuito, a menos que você assine.`
            : pro
            ? statusText(billing)
            : "Notas, faltas, prazos e calendário são gratuitos. O Pro libera a central de arquivos e tira o limite de disciplinas."}
        </Card.Description>
      </Card.Header>

      {pro ? (
        <Card.Content className="flex flex-col gap-4">
          <FeatureList items={features(billing.limits.PRO)} />
          {billing.subscriptionStatus !== "CANCELED" && (
            <>
              <div>
                <Button variant="outline" disabled={busy} onClick={() => setConfirmCancel(true)}>
                  Cancelar assinatura
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">Ao cancelar, o Pro continua até o fim do período já pago e seus arquivos continuam guardados.</p>
            </>
          )}
          <Dialog open={confirmCancel} onOpenChange={(open) => !busy && setConfirmCancel(open)}>
            <DialogContent className="max-w-md">
              <DialogHeader className="gap-2">
                <DialogTitle className="text-lg font-semibold">Cancelar a assinatura?</DialogTitle>
                <DialogDescription>
                  Não haverá nova cobrança.{billing.currentPeriodEnd ? ` O Pro continua até ${date(billing.currentPeriodEnd)}; depois` : " Sua conta"} volta para os limites do plano gratuito, sem apagar nada.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter className="mt-4">
                <Button variant="outline" disabled={busy} onClick={() => setConfirmCancel(false)}>Manter o Pro</Button>
                <Button variant="destructive" disabled={busy} onClick={() => void cancel()}>
                  {spinner} Cancelar assinatura
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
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
                ? `Pagamento no ${methodsText(billing.paymentMethods)}, pela página segura da Abacate Pay. Cancele quando quiser.`
                : "A assinatura ainda não está disponível."}
            </p>
          </div>
        </Card.Content>
      )}
    </Card>
  );
}
