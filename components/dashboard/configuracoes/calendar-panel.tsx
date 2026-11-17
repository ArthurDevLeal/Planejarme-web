"use client";

import { useState } from "react";
import { IconCheck, IconCopy } from "@tabler/icons-react";
import { usersApi } from "@/api/resources";
import { Card } from "@/components/dashboard/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { useCalendarLink } from "@/hooks/use-reviews";
import { ApiException } from "@/types/api";

const steps = [
  { title: "Google Agenda", text: "No computador, abra Outras agendas, clique em + e escolha Do URL. Cole o link. O Google atualiza a cada poucas horas." },
  { title: "iPhone", text: "Em Ajustes, abra Calendário > Contas > Adicionar conta > Outra > Adicionar calendário assinado e cole o link." },
];

export function CalendarPanel() {
  const { url, setUrl, isLoading, error } = useCalendarLink();
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [confirmRotate, setConfirmRotate] = useState(false);

  async function run(action: () => Promise<{ url: string | null }>, failure: string) {
    setBusy(true);
    try {
      await setUrl((await action()).url);
      return true;
    } catch (err) {
      toast.add({ type: "error", title: failure, description: err instanceof ApiException ? err.message : "Tente novamente." });
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function copy(link: string) {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.add({ type: "error", title: "Não foi possível copiar", description: "Selecione o link e copie manualmente." });
    }
  }

  async function rotate() {
    if (await run(usersApi.createCalendar, "Não foi possível gerar um novo link")) setConfirmRotate(false);
  }

  return (
    <>
      <Card aria-label="Sincronizar agenda" isLoading={isLoading} error={error ? "Não foi possível carregar o link da agenda." : null}>
        <Card.Header>
          <Card.Title>Sincronizar agenda</Card.Title>
          <Card.Description>
            Seus prazos e provas aparecem no Google Agenda ou no calendário do iPhone, sem digitar nada duas vezes.
          </Card.Description>
        </Card.Header>

        <Card.Content className="flex flex-col gap-5">
          {!url ? (
            <div>
              <Button type="button" size="lg" disabled={busy} onClick={() => void run(usersApi.createCalendar, "Não foi possível gerar o link")}>
                {busy ? "Gerando…" : "Gerar link da agenda"}
              </Button>
            </div>
          ) : (
            <>
              <div className="flex min-w-0 flex-col gap-2 @lg/card:flex-row">
                <Input readOnly value={url} aria-label="Link da sua agenda" onFocus={(event) => event.currentTarget.select()} className="flex-1" />
                <Button type="button" size="lg" onClick={() => void copy(url)}>
                  {copied ? <IconCheck className="size-5" /> : <IconCopy className="size-5" />}
                  {copied ? "Copiado" : "Copiar"}
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">Quem tiver este link vê seus prazos; não compartilhe.</p>

              <ul className="flex flex-col gap-3">
                {steps.map((step) => (
                  <li key={step.title} className="rounded-2xl bg-muted/40 px-4 py-3">
                    <p className="text-sm font-semibold">{step.title}</p>
                    <p className="text-sm text-muted-foreground">{step.text}</p>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" disabled={busy} onClick={() => setConfirmRotate(true)}>Gerar novo link</Button>
                <Button type="button" variant="outline" disabled={busy} onClick={() => void run(usersApi.deleteCalendar, "Não foi possível desativar")}>Desativar</Button>
              </div>
            </>
          )}
        </Card.Content>
      </Card>

      <Dialog open={confirmRotate} onOpenChange={setConfirmRotate}>
        <DialogContent className="max-w-md">
          <DialogHeader className="gap-2">
            <DialogTitle className="text-lg font-semibold">Gerar novo link</DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              O link antigo para de funcionar. Você precisará colar o novo no Google Agenda ou no iPhone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 flex gap-2 sm:justify-end">
            <Button type="button" variant="outline" disabled={busy} onClick={() => setConfirmRotate(false)}>Cancelar</Button>
            <Button type="button" disabled={busy} onClick={() => void rotate()}>{busy ? "Gerando…" : "Gerar novo link"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
