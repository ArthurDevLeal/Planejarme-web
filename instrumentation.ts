import * as Sentry from "@sentry/nextjs";

export async function register() {
  if (!process.env.NEXT_PUBLIC_SENTRY_DSN) return;
  Sentry.init({
    dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
    // SDK v11: sem PII (equivale ao antigo sendDefaultPii: false), e sem cookies, cabeçalhos ou corpos
    dataCollection: { userInfo: false, cookies: false, httpHeaders: false, httpBodies: [] },
    tracesSampleRate: 0.1,
  });
}

export const onRequestError = Sentry.captureRequestError;
