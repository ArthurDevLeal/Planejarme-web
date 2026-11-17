"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { IconLinkOff, IconLoader2 } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { Skeleton } from "@/components/ui/skeleton";
import { SkySplit } from "@/components/ui/sky-shader";
import { toast } from "@/components/ui/toast";
import { useClassPreview, useImportClass } from "@/hooks/use-class-template";
import { upgradeAction } from "@/lib/api-errors";
import { markAccountConfigured } from "@/lib/auth/account-config";
import { rememberReturnTo } from "@/lib/auth/return-to";
import { getToken } from "@/lib/auth/token";
import { getRef } from "@/lib/referral";
import type { ClassPreview } from "@/schemas/dashboard/class-template-schema";
import { ApiException } from "@/types/api";

const WEEKDAYS = ["Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado"];

const dateParts = (iso: string) => {
  const date = new Date(`${iso}T12:00:00Z`);
  return {
    day: date.toLocaleDateString("pt-BR", { day: "numeric", timeZone: "UTC" }),
    month: date.toLocaleDateString("pt-BR", { month: "short", timeZone: "UTC" }).replace(".", ""),
  };
};

const timeRange = (start: string | null, end: string | null) =>
  start ? `${start}${end ? ` às ${end}` : ""}` : "Horário não informado";

function importedLine(count: number) {
  if (count === 0) return "Ninguém da turma importou ainda.";
  return count === 1 ? "1 colega já importou esta grade." : `${count} colegas já importaram esta grade.`;
}

// O cliente troca a frase da API por uma genérica por código; aqui os casos do import têm frase própria.
function importFailure(err: unknown) {
  if (!(err instanceof ApiException)) return "Tente novamente em instantes.";
  if (err.status === 400) return "Esta disciplina já é sua. Mande o link para os colegas da turma importarem.";
  if (err.status === 404) return "Este link não existe mais. Peça um novo para quem compartilhou.";
  return err.message;
}

function Message({ title, children }: { title: string; children: string }) {
  return (
    <div className="flex flex-col gap-2">
      <IconLinkOff className="size-8 text-muted-foreground" stroke={1.5} aria-hidden />
      <h1 className="text-2xl font-bold tracking-tight text-balance sm:text-3xl">{title}</h1>
      <p className="text-sm text-muted-foreground">{children}</p>
    </div>
  );
}

function Loading() {
  return (
    <div className="flex flex-col gap-6" aria-busy aria-label="Carregando a grade da turma">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-9 w-2/3 rounded-full" />
        <Skeleton className="h-4 w-1/2 rounded-full" />
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <Skeleton className="h-[4.5rem] rounded-[22px]" />
        <Skeleton className="h-[4.5rem] rounded-[22px]" />
      </div>
      <Skeleton className="h-40 rounded-[22px]" />
      <Skeleton className="h-12 rounded-full" />
    </div>
  );
}

function Preview({ preview, busy, onImport }: { preview: ClassPreview; busy: boolean; onImport: () => void }) {
  const details = [preview.professor && `Prof. ${preview.professor}`, preview.classroom && `Sala ${preview.classroom}`, `${preview.workloadHours} h`].filter(Boolean);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex min-w-0 flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-balance [overflow-wrap:anywhere] sm:text-3xl">{preview.disciplineName}</h1>
        <p className="text-sm text-muted-foreground">{details.join(" · ")}</p>
      </header>

      <section aria-labelledby="turma-horarios" className="flex flex-col gap-2">
        <h2 id="turma-horarios" className="text-sm font-semibold">Horários</h2>
        {preview.schedules.length === 0 ? (
          <p className="text-sm text-muted-foreground">Sem horário de aula definido.</p>
        ) : (
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {preview.schedules.map((schedule, index) => (
              <li key={index} className="rounded-[22px] bg-foreground/[0.035] p-4">
                <p className="text-sm font-semibold">{WEEKDAYS[schedule.dayOfWeek]}</p>
                <p className="text-sm text-muted-foreground tabular-nums">{timeRange(schedule.startTime, schedule.endTime)}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="turma-avaliacoes" className="flex flex-col gap-2">
        <h2 id="turma-avaliacoes" className="text-sm font-semibold">Provas e trabalhos</h2>
        {preview.evaluations.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nenhuma avaliação com data ainda.</p>
        ) : (
          <ul className="flex flex-col rounded-[22px] bg-foreground/[0.035] px-4 py-1">
            {preview.evaluations.map((item, index) => {
              const { day, month } = dateParts(item.date);
              return (
                <li key={index} className="flex min-w-0 items-center gap-4 border-t border-foreground/[0.06] py-3 first:border-t-0">
                  <p className="flex w-10 shrink-0 flex-col items-center leading-none">
                    <span className="text-lg font-bold tabular-nums">{day}</span>
                    <span className="text-xs font-medium text-muted-foreground">{month}</span>
                  </p>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{item.title}</p>
                    <p className="text-xs text-muted-foreground">{item.kind === "FINAL" ? "Exame final" : `Peso ${item.weight.toLocaleString("pt-BR")}`}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <dl className="flex flex-col gap-1 rounded-[22px] bg-foreground/[0.035] p-4">
        <dt className="text-xs font-medium text-muted-foreground">Para passar</dt>
        <dd className="text-sm">{preview.ruleText}</dd>
      </dl>

      <div className="flex flex-col gap-3">
        <Button className="h-12 w-full sm:w-fit sm:px-6" disabled={busy} onClick={onImport}>
          {busy && <IconLoader2 className="animate-spin motion-reduce:animate-none" aria-hidden />}
          Importar para o meu semestre
        </Button>
        <p className="text-sm text-muted-foreground tabular-nums">{importedLine(preview.importCount)}</p>
      </div>
    </div>
  );
}

export function PublicClass({ token, autoImport }: { token: string; autoImport: boolean }) {
  const router = useRouter();
  const { preview, error } = useClassPreview(token);
  const { importClass, isImporting } = useImportClass(token);
  const autoStarted = useRef(false);
  const page = `/turma/${encodeURIComponent(token)}`;

  async function runImport(name: string) {
    try {
      const { disciplineId, alreadyImported } = await importClass();
      // Ter uma disciplina já configura a conta: quem chega pelo link da turma pula os 3 passos.
      markAccountConfigured();
      toast.add({
        type: "success",
        title: alreadyImported ? `${name} já está no seu semestre.` : `${name} importada.`,
        description: "Lance suas faltas e notas aqui.",
      });
      router.push(`/dashboard/disciplinas/${encodeURIComponent(disciplineId)}`);
    } catch (err) {
      toast.add({
        type: "error",
        title: "Não foi possível importar",
        description: importFailure(err),
        ...upgradeAction(err, "disciplines"),
      });
      if (autoImport) router.replace(page, { scroll: false });
    }
  }

  function start() {
    if (!preview) return;
    if (getToken()) return void runImport(preview.disciplineName);
    rememberReturnTo(`${page}?import=1`);
    // Indicação do dono só se a pessoa ainda não veio pelo link de outro afiliado; o proxy grava o cookie a partir de ?ref.
    const ref = preview.ownerReferralCode && !getRef() ? `?ref=${encodeURIComponent(preview.ownerReferralCode)}` : "";
    router.push(`/auth/register${ref}`);
  }

  // Volta do cadastro/login com ?import=1: importa uma vez, sem outro clique.
  useEffect(() => {
    if (!autoImport || !preview || autoStarted.current || !getToken()) return;
    autoStarted.current = true;
    void runImport(preview.disciplineName);
  });

  const notFound = error?.status === 404;

  return (
    <SkySplit
      fitViewport
      title={preview ? `${preview.ownerFirstName} montou a grade de ${preview.disciplineName}.` : undefined}
      subtitle={preview ? "Importe em um clique e acompanhe faltas e notas no Planejar.me." : undefined}
    >
      <main className="flex min-h-0 min-w-0 flex-col px-3 py-4 sm:px-8 lg:px-10 lg:py-6 xl:px-16">
        <Link href="/" aria-label="Planejar.me" className="hidden w-fit lg:block"><Logo size="xs" variant="compact" /></Link>
        <div className="scrollbar-none -mx-2 flex min-h-0 flex-1 flex-col overflow-y-auto px-2 py-6">
          <div className="my-auto w-full max-w-xl">
            {preview ? (
              <Preview preview={preview} busy={isImporting} onImport={start} />
            ) : notFound ? (
              <Message title="Este link não existe mais.">Peça um novo para quem compartilhou.</Message>
            ) : error ? (
              <Message title="Não deu para abrir a grade agora.">Confira sua conexão e recarregue a página.</Message>
            ) : (
              <Loading />
            )}
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          Organize seu semestre no <Link href="/" className="text-primary hover:underline">Planejar.me</Link>
        </p>
      </main>
    </SkySplit>
  );
}
