import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1"],
  output: "standalone",
  // O botão do Next em dev ficava em cima do rodapé da sidebar (Configurações, Lixeira, Sair).
  devIndicators: { position: "bottom-right" },
};

export default nextConfig;
