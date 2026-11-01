import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1"],
  // O `dockerfile` copia .next/standalone; na Vercel essa opção não muda nada.
  output: "standalone",
};

export default nextConfig;
