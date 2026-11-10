"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { IconLoader2 } from "@tabler/icons-react";
import { billingApi } from "@/api/resources";
import { features, FeatureList, methodsText } from "@/components/dashboard/plan-card";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { SegmentedSwitch } from "@/components/ui/segmented-switch";
import { Skeleton } from "@/components/ui/skeleton";
import { SkyShader } from "@/components/ui/sky-shader";
import { SmoothBox } from "@/components/ui/smooth-box";
import { toast } from "@/components/ui/toast";
import { useBilling } from "@/hooks/use-user";
import type { BillingInterval } from "@/schemas/dashboard/billing-schema";
import { ApiException } from "@/types/api";

// Quem desiste do Pro segue para a configuração inicial, como antes desta tela existir.
const NEXT = "/steps/1";

/** "R$ 19,90" vira "R$ 19" forte e ",90" apagado, como na referência. */
function Price({ cents, per }: { cents: number; per: string }) {
  const parts = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).formatToParts(cents / 100);
  const cut = parts.findIndex((part) => part.type === "decimal");
  const whole = parts.slice(0, cut).map((part) => part.value).join("");
  const rest = parts.slice(cut).map((part) => part.value).join("");
  return (
    <p className="flex items-baseline gap-1.5 tabular-nums">
      <span className="text-4xl font-bold tracking-tight sm:text-5xl">
        {whole}
        <span className="text-muted-foreground/45">{rest}</span>
      </span>
      <span className="text-sm text-muted-foreground">{per}</span>
    </p>
  );
}

export function PlanChoice() {
  const { billing, error } = useBilling();
  const params = useSearchParams();
  // ?assinar=monthly mantém o período escolhido na landing.
  const [interval, setInterval] = useState<BillingInterval>(params.get("assinar") === "monthly" ? "monthly" : "yearly");
  const [busy, setBusy] = useState(false);

  async function subscribe() {
    setBusy(true);
    try {
      window.location.assign((await billingApi.checkout(interval)).url);
    } catch (err) {
      toast.add({ type: "error", title: "Não foi possível abrir a cobrança", description: err instanceof ApiException ? err.message : "Tente novamente em instantes." });
      setBusy(false);
    }
  }

  const prices = billing?.prices;
  const yearlySaving = prices ? Math.round((1 - prices.yearlyCents / (prices.monthlyCents * 12)) * 100) : 0;

  return (
    <div className="flex min-h-dvh w-full p-2 sm:p-3 lg:p-4">
      <SmoothBox radius={32} lift className="flex w-full min-w-0 flex-1" boxClassName="w-full" innerClassName="flex w-full flex-col items-center gap-8 px-4 py-6 sm:px-8 lg:py-10">
        <div className="w-full">
          <Logo size="xs" variant="compact" />
        </div>

        <header className="flex max-w-[34rem] flex-col items-center gap-3 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-balance sm:text-5xl">Sua conta está criada. Como quer começar?</h1>
          <p className="text-pretty text-muted-foreground">
            O gratuito já organiza notas, faltas e prazos. O Pro libera a central de arquivos e tira o limite de disciplinas.
          </p>
        </header>

        <SegmentedSwitch
          aria-label="Período de cobrança"
          value={interval}
          onValueChange={setInterval}
          options={[
            { value: "monthly", label: "Mensal" },
            { value: "yearly", label: yearlySaving > 0 ? `Anual (economize ${yearlySaving}%)` : "Anual" },
          ]}
        />

        <div className="flex w-full max-w-[52rem] flex-col gap-3">
          {error ? (
            <p role="alert" className="rounded-3xl bg-foreground/[0.035] px-5 py-4 text-center text-sm text-muted-foreground">
              Não deu para carregar os planos agora. Você pode assinar depois em Configurações, na parte Plano e cobrança.
            </p>
          ) : !billing || !prices ? (
            <Skeleton className="h-[26rem] w-full rounded-[32px]" aria-busy />
          ) : (
            <div className="grid grid-cols-1 gap-2 rounded-[32px] bg-foreground/[0.04] p-2 md:grid-cols-2">
              <section aria-labelledby="plan-free" className="flex flex-col gap-6 p-5 sm:p-7">
                <div className="flex flex-col gap-1">
                  <h2 id="plan-free" className="text-lg font-semibold">Gratuito</h2>
                  <p className="text-sm text-muted-foreground">Para organizar o semestre</p>
                </div>
                <Price cents={0} per="para sempre" />
                <div className="flex flex-col gap-3 border-t border-foreground/[0.08] pt-5">
                  <p className="text-sm font-medium">O que vem:</p>
                  <FeatureList items={["Calendário, faltas, notas e pendências", ...features(billing.limits.FREE)]} />
                </div>
                <p className="mt-auto rounded-full bg-foreground/[0.05] px-4 py-2.5 text-center text-sm font-medium text-muted-foreground">
                  Já é o seu plano
                </p>
              </section>

              <section aria-labelledby="plan-pro" className="flex flex-col gap-6 rounded-[26px] bg-card p-5 shadow-[0_1px_2px_rgb(20_40_100/0.06),0_8px_24px_-12px_rgb(20_40_100/0.18)] sm:p-7">
                <div className="flex flex-col gap-1">
                  <h2 id="plan-pro" className="text-lg font-semibold">Pro</h2>
                  <p className="text-sm text-muted-foreground">Para guardar e compartilhar material</p>
                </div>
                <div className="flex flex-col gap-1">
                  <Price cents={interval === "monthly" ? prices.monthlyCents : prices.yearlyCents} per={interval === "monthly" ? "/mês" : "/ano"} />
                  {interval === "yearly" && (
                    <p className="text-xs text-muted-foreground tabular-nums">
                      Sai por {(prices.yearlyCents / 1200).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })} por mês.
                    </p>
                  )}
                </div>
                <div className="flex flex-col gap-3 border-t border-foreground/[0.08] pt-5">
                  <p className="text-sm font-medium">Tudo do gratuito, e mais:</p>
                  <FeatureList items={features(billing.limits.PRO)} />
                </div>
                <div className="mt-auto flex flex-col gap-2">
                  <Button className="h-11" disabled={busy || !billing.checkoutAvailable} onClick={() => void subscribe()}>
                    {busy && <IconLoader2 className="animate-spin motion-reduce:animate-none" aria-hidden />}
                    Assinar o Pro
                  </Button>
                  <p className="text-center text-xs text-muted-foreground">
                    {billing.checkoutAvailable
                      ? `Pagamento no ${methodsText(billing.paymentMethods)} pela Abacate Pay. Cancele quando quiser.`
                      : "A assinatura ainda não está disponível."}
                  </p>
                </div>
              </section>
            </div>
          )}

          <SkyShader innerClassName="flex flex-col items-center gap-3 px-6 py-8 text-center text-white sm:py-10">
            <div aria-hidden className="absolute inset-0 -z-[5] bg-[#10308F]/25" />
            <h2 className="text-xl font-semibold tracking-tight">Prefere decidir depois?</h2>
            <p className="max-w-[38ch] text-sm text-white/85">
              Entre com o gratuito. O Pro fica em Configurações, na parte Plano e cobrança, e nada se perde se você mudar de ideia.
            </p>
            <Button nativeButton={false} variant="secondary" render={<Link href={NEXT} />} className="mt-1 h-11 px-6">
              Entrar com o gratuito
            </Button>
          </SkyShader>
        </div>
      </SmoothBox>
    </div>
  );
}
