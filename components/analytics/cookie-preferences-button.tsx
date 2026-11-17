"use client";
import { Button } from "@/components/ui/button";
import { setConsent } from "@/lib/analytics/consent";

export function CookiePreferencesButton() {
  return (
    <Button variant="outline" className="w-fit px-5" onClick={() => setConsent(null)}>
      Preferências de cookies
    </Button>
  );
}
