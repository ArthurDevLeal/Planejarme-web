"use client";

import { useState } from "react";
import { IconCheck, IconCopy, IconLink } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { useClassTemplate } from "@/hooks/use-class-template";
import { ApiException } from "@/types/api";

const PRIVACY = "Seus colegas recebem horários, provas e a regra. Nunca suas notas, faltas ou arquivos.";

export function importCountText(count: number) {
  if (count === 0) return "Ninguém importou ainda";
  return count === 1 ? "1 colega importou" : `${count} colegas importaram`;
}

export function ClassLink({ disciplineId }: { disciplineId: string }) {
  const { template, isLoading, error, createTemplate, revokeTemplate, isSaving } = useClassTemplate(disciplineId);
  const [confirming, setConfirming] = useState(false);
  const [copied, setCopied] = useState(false);
  const url = template && typeof window !== "undefined" ? `${window.location.origin}/turma/${template.token}` : "";

  async function run(action: () => Promise<unknown>, failure: string) {
    try {
      await action();
      return true;
    } catch (err) {
      toast.add({ type: "error", title: failure, description: err instanceof ApiException ? err.message : "Tente novamente." });
      return false;
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast.add({ title: "Link copiado" });
    } catch {
      toast.add({ type: "error", title: "Não foi possível copiar", description: "Selecione o link e copie manualmente." });
    }
  }

  async function revoke() {
    if (await run(revokeTemplate, "Não foi possível revogar")) setConfirming(false);
  }

  return (
    <section aria-labelledby="class-link" className="flex min-w-0 flex-col gap-3 rounded-[22px] bg-foreground/[0.035] p-4">
      <div className="flex flex-col gap-1">
        <h3 id="class-link" className="text-sm font-semibold">Link da turma</h3>
        <p className="text-sm text-muted-foreground">{PRIVACY}</p>
      </div>

      {isLoading ? (
        <Skeleton className="h-12 rounded-full" />
      ) : error ? (
        <p className="text-sm text-muted-foreground">Não deu para carregar o link da turma agora.</p>
      ) : template ? (
        <>
          <div className="flex min-w-0 gap-2">
            <Input aria-label="Link da turma" readOnly value={url} onFocus={(event) => event.target.select()} className="min-w-0 flex-1 text-xs" />
            <Button type="button" variant="secondary" className="px-4" onClick={() => void copy()}>
              {copied ? <IconCheck aria-hidden /> : <IconCopy aria-hidden />}
              {copied ? "Copiado" : "Copiar"}
            </Button>
          </div>
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground tabular-nums">{importCountText(template.importCount)}</p>
            <Button type="button" variant="ghost" size="sm" className="shrink-0 text-destructive hover:bg-destructive/10 hover:text-destructive" disabled={isSaving} onClick={() => setConfirming(true)}>
              Revogar
            </Button>
          </div>
        </>
      ) : (
        <Button type="button" className="w-fit px-5" disabled={isSaving} onClick={() => void run(createTemplate, "Não foi possível criar o link")}>
          <IconLink aria-hidden /> Criar link da turma
        </Button>
      )}

      <Dialog open={confirming} onOpenChange={setConfirming}>
        <DialogContent className="max-w-md">
          <DialogHeader className="gap-2">
            <DialogTitle className="text-lg font-semibold">Revogar o link da turma?</DialogTitle>
            <DialogDescription>Quem abrir o link não consegue mais importar. Quem já importou continua com a disciplina. Se criar outro link, o endereço muda.</DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4">
            <Button type="button" variant="outline" disabled={isSaving} onClick={() => setConfirming(false)}>Cancelar</Button>
            <Button type="button" variant="destructive" disabled={isSaving} onClick={() => void revoke()}>Revogar link</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
