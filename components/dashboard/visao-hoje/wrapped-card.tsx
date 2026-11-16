"use client";
import Link from "next/link";
import { Card } from "@/components/dashboard/card";
import { Button } from "@/components/ui/button";
import { useUserContext } from "@/hooks/use-user";
import { useWrapped } from "@/hooks/use-wrapped";
import { wrappedCards } from "@/lib/wrapped";

/** Linha discreta que oferece a retrospectiva quando a API libera (fim do semestre e dados suficientes). */
export function WrappedOffer() {
  const semesterId = useUserContext().context?.currentSemesterId ?? undefined;
  const { wrapped } = useWrapped(semesterId);
  if (!semesterId || !wrapped?.available) return null;
  return (
    <Card aria-label="Retrospectiva do semestre">
      <div className="flex min-w-0 flex-col gap-3 @lg/card:flex-row @lg/card:items-center @lg/card:justify-between">
        <div className="min-w-0">
          <p className="text-xl leading-7 font-bold tracking-tight">Seu semestre em {wrappedCards(wrapped).length} cartões</p>
          <p className="text-sm text-muted-foreground">{wrapped.semesterName}, do jeito que foi.</p>
        </div>
        <Button variant="outline" nativeButton={false} className="h-11 px-4" render={<Link href={`/dashboard/wrapped/${encodeURIComponent(semesterId)}`} />}>
          Ver retrospectiva
        </Button>
      </div>
    </Card>
  );
}
