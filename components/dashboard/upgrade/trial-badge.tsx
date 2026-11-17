"use client";

import { useBilling } from "@/hooks/use-user";
import { openUpgrade, trialDaysLeft } from "./open-upgrade";

/** Selo discreto do teste grátis; clicar abre as condições do Pro. */
export function TrialBadge() {
  const { billing } = useBilling();
  if (!billing?.trialActive) return null;
  const days = trialDaysLeft(billing.trialEndsAt);
  const label = days === null ? "Pro grátis" : days <= 1 ? "Pro grátis · último dia" : `Pro grátis · ${days} dias`;
  return (
    <button
      type="button"
      onClick={() => openUpgrade("generic")}
      className="mt-3 inline-flex min-h-8 items-center rounded-full bg-primary/10 px-3 text-xs font-semibold text-primary transition-colors hover:bg-primary/15 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
    >
      {label}
    </button>
  );
}
