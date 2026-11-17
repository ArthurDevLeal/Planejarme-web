"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { IconLoader2 } from "@tabler/icons-react";
import { billingApi } from "@/api/resources";
import { FeatureList, features } from "@/components/dashboard/plan-card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { SegmentedSwitch } from "@/components/ui/segmented-switch";
import { useBilling } from "@/hooks/use-user";
import { track } from "@/lib/analytics/track";
import { UPGRADE_HREF } from "@/lib/api-errors";
import { formatBRL } from "@/lib/referral";
import type { BillingInterval } from "@/schemas/dashboard/billing-schema";
import { ApiException } from "@/types/api";
import { OPEN_UPGRADE_EVENT, type UpgradeReason } from "./open-upgrade";

const COPY: Record<UpgradeReason, { title: string; text: string }> = {
  "quiz-limit": { title: "Seus simulados do mês acabaram", text: "O Pro tira esse limite para você treinar antes de cada prova." },
  "flashcard-limit": { title: "Seus baralhos do mês acabaram", text: "O Pro gera até 20 baralhos por mês a partir dos seus materiais." },
  files: { title: "A central de arquivos é do Pro", text: "Guarde PDFs, slides e fotos de cada disciplina e compartilhe por link." },
  storage: { title: "Seu espaço de arquivos acabou", text: "O Pro aumenta o armazenamento. Nada do que você já guardou é apagado." },
  disciplines: { title: "Você chegou ao limite de disciplinas", text: "O Pro tira o limite de disciplinas por semestre." },
  reviews: { title: "Revisões automáticas são do Pro", text: "O app distribui revisões antes de cada prova e lembra você no dia certo." },
  generic: { title: "Assine o Pro", text: "Mais espaço, arquivos e disciplinas, sem mudar nada do que você já usa." },
};

/** Montado uma vez no layout do dashboard; abre com `openUpgrade(reason)`. */
export function UpgradeDialogHost() {
  const { billing } = useBilling();
  const [reason, setReason] = useState<UpgradeReason | null>(null);
  const [interval, setInterval] = useState<BillingInterval>("yearly");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onOpen = (event: Event) => {
      const next = (event as CustomEvent<UpgradeReason>).detail ?? "generic";
      setError(null);
      setBusy(false);
      setReason(next);
      track("paywall_viewed", { reason: next });
    };
    window.addEventListener(OPEN_UPGRADE_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_UPGRADE_EVENT, onOpen);
  }, []);

  async function subscribe() {
    if (!reason) return;
    track("upgrade_clicked", { reason, interval });
    setBusy(true);
    setError(null);
    try {
      window.location.assign((await billingApi.checkout(interval)).url);
    } catch (err) {
      setError(err instanceof ApiException ? err.message : "Não foi possível abrir a cobrança. Tente novamente em instantes.");
      setBusy(false);
    }
  }

  const copy = COPY[reason ?? "generic"] ?? COPY.generic;
  const prices = billing?.prices;
  const cents = prices ? (interval === "monthly" ? prices.monthlyCents : prices.yearlyCents) : null;

  return (
    <Dialog open={reason !== null} onOpenChange={(open) => !busy && !open && setReason(null)}>
      <DialogContent className="max-w-md">
        <DialogHeader className="gap-2">
          <DialogTitle className="text-lg font-semibold">{copy.title}</DialogTitle>
          <DialogDescription>{copy.text}</DialogDescription>
        </DialogHeader>

        {billing && prices && cents !== null && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-3 rounded-[22px] bg-primary/[0.07] p-4">
              <FeatureList items={features(billing.limits.PRO)} />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <SegmentedSwitch
                aria-label="Período de cobrança"
                value={interval}
                onValueChange={setInterval}
                options={[{ value: "monthly", label: "Mensal" }, { value: "yearly", label: "Anual" }]}
                className="min-h-10"
              />
              <p className="tabular-nums">
                <span className="text-2xl font-bold tracking-tight">{formatBRL(cents)}</span>
                <span className="text-sm text-muted-foreground"> {interval === "monthly" ? "por mês" : "por ano"}</span>
              </p>
            </div>
            {interval === "yearly" && (
              <p className="-mt-2 text-xs text-muted-foreground tabular-nums">Equivale a {formatBRL(Math.round(prices.yearlyCents / 12))} por mês.</p>
            )}
          </div>
        )}

        {error && <p role="alert" className="rounded-[18px] bg-destructive/10 px-4 py-3 text-sm text-[#C62F35]">{error}</p>}

        <DialogFooter className="mt-2">
          <Button variant="outline" disabled={busy} onClick={() => setReason(null)}>Agora não</Button>
          {billing && !billing.checkoutAvailable ? (
            <Button nativeButton={false} render={<Link href={UPGRADE_HREF} onClick={() => setReason(null)} />}>Ver o plano Pro</Button>
          ) : (
            <Button disabled={busy || !billing} onClick={() => void subscribe()}>
              {busy && <IconLoader2 className="animate-spin motion-reduce:animate-none" aria-hidden />}
              Assinar o Pro
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
