import { withSentryConfig } from "@sentry/nextjs/config";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1"],
  output: "standalone",
  // O botão do Next em dev ficava em cima do rodapé da sidebar (Configurações, Lixeira, Sair).
  devIndicators: { position: "bottom-right" },
};

export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  silent: true,
  telemetry: false,
  // sem token não há upload de source maps
  sourcemaps: { disable: !process.env.SENTRY_AUTH_TOKEN },
});
