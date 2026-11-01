"use client";

import { OAuthCallback } from "@/components/auth/oauth-callback";

export default function OAuthCallbackPage() {
  return (
    <OAuthCallback.Root>
      <OAuthCallback.Status />
    </OAuthCallback.Root>
  );
}
