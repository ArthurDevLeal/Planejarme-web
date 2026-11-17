"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconCheck } from "@tabler/icons-react";
import { Dashboard } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import { SmoothBox } from "@/components/ui/smooth-box";
import { openUpgrade } from "@/components/dashboard/upgrade/open-upgrade";
import { useBilling } from "@/hooks/use-user";

const PERKS = [
  "Envie PDFs, slides e fotos de cada disciplina",
  "Organize em pastas e guarde links como atalhos",
  "Compartilhe uma pasta ou disciplina inteira por link",
];

/** A central de arquivos é do Pro. O que foi compartilhado com a pessoa continua aberto no gratuito. */
export function ArquivosProGate({ children }: { children: React.ReactNode }) {
  const { billing } = useBilling();
  const received = usePathname().startsWith("/dashboard/arquivos/compartilhados");
  // Enquanto carrega, mostra a página: a API já recusa o que o gratuito não pode fazer.
  if (received || !billing || billing.plan === "PRO") return children;

  return (
    <div className="flex h-full min-h-0 w-full flex-col gap-4">
      <Dashboard.Header headerTitle="Central de arquivos" message="Seus materiais da faculdade em um lugar só" />
      <SmoothBox radius={28} border={0} borderTop="transparent" borderBottom="transparent" fill="var(--card)" innerClassName="flex flex-col items-start gap-5 p-6 sm:p-8">
        <div className="flex max-w-[52ch] flex-col gap-2">
          <h2 className="text-2xl font-bold tracking-tight">A central de arquivos é do plano Pro</h2>
          <p className="text-pretty text-muted-foreground">
            Notas, faltas, prazos e calendário continuam grátis. Para guardar e compartilhar material, assine o Pro.
          </p>
        </div>
        <ul className="flex flex-col gap-2 text-sm">
          {PERKS.map((perk) => (
            <li key={perk} className="flex items-start gap-2">
              <IconCheck className="mt-0.5 size-4 shrink-0 text-primary" stroke={2.2} aria-hidden />
              {perk}
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={() => openUpgrade("files")} className="h-11 px-6">
            Ver o plano Pro
          </Button>
          <Button nativeButton={false} variant="ghost" render={<Link href="/dashboard/arquivos/compartilhados" />} className="h-11">
            Abrir o que compartilharam comigo
          </Button>
        </div>
      </SmoothBox>
    </div>
  );
}
