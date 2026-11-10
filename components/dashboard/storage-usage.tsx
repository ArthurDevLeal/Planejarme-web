"use client";

import Link from "next/link";
import { Card } from "@/components/dashboard/card";
import { Progress, ProgressIndicator, ProgressTrack } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useUsage } from "@/hooks/use-user";
import { formatBytes } from "@/lib/arquivos-helpers";
import { cn } from "@/lib/utils";

const PLAN_NAMES: Record<string, string> = { FREE: "Gratuito", PRO: "Pro" };

/** Uso do armazenamento do plano. `upgradeHref` aparece quando o espaço está acabando. */
export function StorageUsage({ upgradeHref }: { upgradeHref?: string }) {
  const { usage, error } = useUsage();
  if (error) return null;

  const percent = usage ? Math.min(100, (usage.usedBytes / usage.limitBytes) * 100) : 0;
  const full = percent >= 100;
  const tight = percent >= 90;

  return (
    <Card aria-label="Armazenamento">
      <Card.Header>
        <Card.Title>Armazenamento</Card.Title>
        <Card.Description>
          {usage ? `Plano ${PLAN_NAMES[usage.plan] ?? usage.plan}. A lixeira conta até ser esvaziada.` : "Carregando seu uso…"}
        </Card.Description>
      </Card.Header>
      <Card.Content className="flex flex-col gap-3">
        {usage ? (
          <>
            <p className="text-sm text-muted-foreground">
              <span className="text-2xl font-bold tracking-tight text-foreground tabular-nums">{formatBytes(usage.usedBytes)}</span>{" "}
              de {formatBytes(usage.limitBytes)}
            </p>
            <Progress value={percent} aria-label="Espaço usado" aria-valuetext={`${formatBytes(usage.usedBytes)} de ${formatBytes(usage.limitBytes)}`}>
              <ProgressTrack className="h-2">
                <ProgressIndicator className={cn(tight && "bg-destructive")} />
              </ProgressTrack>
            </Progress>
            {usage.savedBytes > 0 && (
              <p className="text-xs text-muted-foreground">
                A compressão no envio já economizou <span className="font-medium text-foreground tabular-nums">{formatBytes(usage.savedBytes)}</span>.
              </p>
            )}
            {tight && (
              <p role="status" className="text-xs text-destructive">
                {full
                  ? "Sem espaço: novos envios ficam bloqueados. Nada do que você já guardou é apagado."
                  : "Seu espaço está acabando."}{" "}
                {upgradeHref && <Link href={upgradeHref} className="font-semibold underline underline-offset-2">Fazer upgrade</Link>}
              </p>
            )}
          </>
        ) : (
          <>
            <Skeleton className="h-8 w-40 rounded-xl" />
            <Skeleton className="h-2 w-full rounded-full" />
          </>
        )}
      </Card.Content>
    </Card>
  );
}
