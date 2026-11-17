"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useSWRConfig } from "swr";
import { IconCheck, IconLoader2 } from "@tabler/icons-react";
import { invalidateResource } from "@/api/invalidate";
import { flashcardsApi } from "@/api/resources";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { openUpgrade } from "@/components/dashboard/upgrade/open-upgrade";
import { useDecks } from "@/hooks/use-flashcards";
import { cn } from "@/lib/utils";
import type { DeckSize } from "@/schemas/dashboard/flashcard-schema";
import { ApiException, ErrorCode } from "@/types/api";

// Tempos aproximados das etapas reais da geração (extrair texto, chamar o modelo, validar a saída).
const STEP_AT_MS = [0, 5_000, 25_000];
const STEPS = ["Lendo seus materiais", "Escrevendo os cartões", "Conferindo o conteúdo"];
const renews = (iso: string) => new Date(iso).toLocaleDateString("pt-BR", { day: "numeric", month: "short", timeZone: "America/Sao_Paulo" });

export function GenerateDeckDialog({ disciplineId, count, open, onOpenChange }: {
  disciplineId: string;
  count: DeckSize;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const { mutate } = useSWRConfig();
  const { usage } = useDecks(open ? disciplineId : null);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<number | null>(null);
  const abort = useRef<AbortController | null>(null);
  const generating = step !== null;
  const exhausted = usage ? usage.used >= usage.limit : false;

  useEffect(() => () => abort.current?.abort(), []);
  useEffect(() => {
    if (!generating) return;
    const timers = STEP_AT_MS.slice(1).map((ms, index) => setTimeout(() => setStep(index + 1), ms));
    return () => timers.forEach(clearTimeout);
  }, [generating]);

  function change(next: boolean) {
    if (!next) {
      // Fechar no meio cancela a espera; o baralho que a API terminar aparece na lista.
      abort.current?.abort();
      if (generating) void invalidateResource("flashcards", mutate);
      setStep(null);
    } else setError(null);
    onOpenChange(next);
  }

  function upgrade() {
    change(false);
    openUpgrade("flashcard-limit");
  }

  async function generate() {
    const controller = new AbortController();
    abort.current = controller;
    setError(null);
    setStep(0);
    try {
      const deck = await flashcardsApi.create({ disciplineId, count }, controller.signal);
      if (controller.signal.aborted) return;
      void invalidateResource("flashcards", mutate);
      onOpenChange(false);
      router.push(`/dashboard/flashcards/${encodeURIComponent(deck.id)}`);
    } catch (cause) {
      if (controller.signal.aborted) return;
      if (cause instanceof ApiException && cause.errorCode === ErrorCode.PLAN_LIMIT_REACHED) return upgrade();
      setError(cause instanceof ApiException ? cause.message : "Não foi possível gerar o baralho. Tente de novo.");
    } finally {
      if (!controller.signal.aborted) setStep(null);
    }
  }

  return (
    <Dialog open={open} onOpenChange={change}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Gerar baralho</DialogTitle>
          <DialogDescription>{count} cartões feitos só do que está nos materiais da disciplina.</DialogDescription>
        </DialogHeader>

        {generating ? (
          <div className="flex flex-col gap-4">
            <p aria-live="polite" className="flex items-center gap-2 text-base font-semibold">
              <IconLoader2 aria-hidden className="size-5 animate-spin text-primary" />
              {STEPS[step]}
            </p>
            <ol className="flex flex-col gap-2 text-sm" aria-label="Etapas">
              {STEPS.map((label, index) => (
                <li key={label} className={cn("flex items-center gap-2", index <= step ? "text-foreground" : "text-muted-foreground")}>
                  {index < step ? <IconCheck aria-hidden className="size-4 text-primary" stroke={2.2} /> : <span aria-hidden className="size-4" />}
                  {label}
                  {index < step && <span className="sr-only">(concluído)</span>}
                </li>
              ))}
            </ol>
            <p className="text-xs text-muted-foreground">Pode levar um minuto. Se fechar, o baralho continua sendo feito e aparece na lista.</p>
          </div>
        ) : (
          <div className="flex min-w-0 flex-col gap-3">
            {usage && (
              <p className="text-xs text-muted-foreground tabular-nums">
                {exhausted
                  ? `Você usou os ${usage.limit} baralhos deste mês. Renova em ${renews(usage.renewsAt)}.`
                  : `${usage.used} de ${usage.limit} baralhos este mês`}
              </p>
            )}
            {exhausted && <Button variant="outline" className="self-start" onClick={upgrade}>Gerar mais com o Pro</Button>}
            {error && <p role="alert" className="rounded-[18px] bg-destructive/10 px-4 py-3 text-sm text-[#C62F35]">{error}</p>}
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => change(false)}>Cancelar</Button>
          {!generating && <Button onClick={() => void generate()} disabled={exhausted}>Gerar baralho</Button>}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
