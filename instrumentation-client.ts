import * as Sentry from "@sentry/nextjs";

if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
  Sentry.init({
    dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
    // SDK v11 coleta PII por padrão: desligado item por item (URL pode levar token de reset de senha)
    dataCollection: { userInfo: false, cookies: false, httpHeaders: false, httpBodies: [], urlQueryParams: false, stackFrameVariables: false, databaseQueryData: false },
  });
}

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
