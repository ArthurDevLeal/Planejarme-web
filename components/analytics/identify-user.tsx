"use client";
import { useEffect, useSyncExternalStore } from "react";
import { useUsage, useUserContext } from "@/hooks/use-user";
import { getConsent, subscribeConsent } from "@/lib/analytics/consent";
import { identify } from "@/lib/analytics/track";

// Só id e plano: nunca e-mail nem nome.
export function IdentifyUser() {
  const { context } = useUserContext();
  const { usage } = useUsage();
  const consent = useSyncExternalStore(subscribeConsent, getConsent, () => null);
  const id = context?.user.id;
  const plan = usage?.plan;

  useEffect(() => {
    if (!id || consent !== "accepted") return;
    // adia um tick: o init do provider roda no mesmo ciclo de efeitos
    const t = setTimeout(() => identify(id, plan ? { plan } : undefined), 0);
    return () => clearTimeout(t);
  }, [id, plan, consent]);

  return null;
}
