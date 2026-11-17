"use client";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { SmoothBox } from "@/components/ui/smooth-box";
import { getConsent, setConsent, subscribeConsent } from "@/lib/analytics/consent";

export function CookieBanner() {
  const consent = useSyncExternalStore(subscribeConsent, getConsent, () => "pending");
  if (consent !== null) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center p-3 sm:justify-start sm:p-5">
      <section
        role="region"
        aria-label="Preferências de cookies"
        className="pointer-events-auto w-full max-w-md"
      >
        <SmoothBox radius={22} fill="var(--glass-overlay)" innerClassName="flex flex-col gap-3 p-4">
          <p className="text-sm leading-relaxed text-foreground">
            Usamos cookies necessários para você entrar na conta. Com a sua permissão, também medimos como o site é
            usado para melhorá-lo. Detalhes na{" "}
            <Link href="/privacidade" className="font-semibold text-primary underline-offset-4 hover:underline">
              política de privacidade
            </Link>
            .
          </p>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" size="lg" onClick={() => setConsent("rejected")}>
              Recusar
            </Button>
            <Button size="lg" onClick={() => setConsent("accepted")}>
              Aceitar
            </Button>
          </div>
        </SmoothBox>
      </section>
    </div>
  );
}
