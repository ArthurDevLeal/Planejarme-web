import type { Metadata } from "next";
import { PublicShare } from "@/components/dashboard/arquivos/compartilhados/public-share";

// O endereço é o que dá acesso: nada de indexar nem de vazar o link pelo Referer.
export const metadata: Metadata = {
  title: "Arquivo compartilhado",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function CompartilhadoPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <PublicShare token={token} />;
}
