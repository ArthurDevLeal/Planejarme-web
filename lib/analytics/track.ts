"use client";
import posthog from "posthog-js";
import { getConsent } from "./consent";

export const POSTHOG_KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY;

export function analyticsEnabled() {
  return Boolean(POSTHOG_KEY) && getConsent() === "accepted" && posthog.__loaded;
}

export function track(event: string, props?: Record<string, unknown>) {
  if (analyticsEnabled()) posthog.capture(event, props);
}

export function identify(id: string, props?: Record<string, unknown>) {
  if (analyticsEnabled()) posthog.identify(id, props);
}

export function resetAnalytics() {
  if (posthog.__loaded) posthog.reset();
}
