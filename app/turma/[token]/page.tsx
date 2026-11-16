import type { Metadata } from "next";
import { PublicClass } from "@/components/dashboard/disciplinas/public-class";

// O endereço é o que dá acesso: nada de indexar nem de vazar o link pelo Referer.
export const metadata: Metadata = {
  title: "Grade da turma",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function TurmaPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ import?: string }>;
}) {
  const [{ token }, query] = await Promise.all([params, searchParams]);
  return <PublicClass token={token} autoImport={query.import === "1"} />;
}
