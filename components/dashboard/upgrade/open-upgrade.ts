export type UpgradeReason = "quiz-limit" | "flashcard-limit" | "files" | "storage" | "disciplines" | "reviews" | "generic";

export const OPEN_UPGRADE_EVENT = "pm:open-upgrade";

/** Abre o diálogo de upgrade de qualquer lugar, inclusive fora do React (toasts, helpers de erro). */
export function openUpgrade(reason: UpgradeReason = "generic") {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<UpgradeReason>(OPEN_UPGRADE_EVENT, { detail: reason }));
}

/** Dias que faltam do teste grátis, arredondando para cima; null quando não há teste. */
export function trialDaysLeft(trialEndsAt: string | null | undefined, now = Date.now()) {
  if (!trialEndsAt) return null;
  return Math.max(0, Math.ceil((new Date(trialEndsAt).getTime() - now) / 86_400_000));
}
