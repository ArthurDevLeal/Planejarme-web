"use client";
import posthog from "posthog-js";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useSyncExternalStore } from "react";
import { getConsent, subscribeConsent } from "@/lib/analytics/consent";
import { POSTHOG_KEY } from "@/lib/analytics/track";

function PageView({ active }: { active: boolean }) {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  useEffect(() => {
    if (active) posthog.capture("$pageview", { $current_url: window.location.href });
  }, [active, pathname, search]);
  return null;
}

export function PostHogProvider() {
  const consent = useSyncExternalStore(subscribeConsent, getConsent, () => null);
  const active = Boolean(POSTHOG_KEY) && consent === "accepted";

  useEffect(() => {
    if (!POSTHOG_KEY) return;
    if (active) {
      if (posthog.__loaded) posthog.opt_in_capturing();
      else
        posthog.init(POSTHOG_KEY, {
          api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com",
          autocapture: false,
          capture_pageview: false,
          person_profiles: "identified_only",
        });
    } else if (posthog.__loaded) {
      posthog.opt_out_capturing();
      posthog.reset();
    }
  }, [active]);

  return (
    <Suspense fallback={null}>
      <PageView active={active} />
    </Suspense>
  );
}
