"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { IconPlus, IconX } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SegmentedSwitch } from "@/components/ui/segmented-switch";
import { calculateCurrentAverage, calculateNeededOnNext, type AvaliacaoSimulada } from "@/lib/calculadora-helpers";
import { cn } from "@/lib/utils";
import { Reveal, SectionTitle } from "./parts";

type System = "ARITHMETIC" | "WEIGHTED";
type Row = { id: number; nome: string; nota: string; peso: string };

const START: Row[] = [
  { id: 1, nome: "P1", nota: "6,5", peso: "3" },
  { id: 2, nome: "Trabalho", nota: "8", peso: "2" },
  { id: 3, nome: "P2", nota: "", peso: "5" },
];

const toNumber = (text: string) => {
  const value = Number(text.trim().replace(",", "."));
  return text.trim() === "" || Number.isNaN(value) ? null : value;
};
const comma = (text: string) => text.replace(/(\d)\.(\d)/g, "$1,$2");

/** A calculadora de média do app, sem conta: usa as mesmas funções de lib/calculadora-helpers. */
export function LandingCalculator() {
  const [rows, setRows] = useState(START);
  const [system, setSystem] = useState<System>("ARITHMETIC");
  const [passing, setPassing] = useState("7");
  const nextId = useState(() => ({ current: 4 }))[0];
  const baseId = useId();

  const passingScore = Math.min(10, Math.max(0, toNumber(passing) ?? 7));
  const evaluations: AvaliacaoSimulada[] = rows.map((row) => {
    const nota = toNumber(row.nota);
    return {
      id: String(row.id),
      nome: row.nome.trim() || "avaliação",
      peso: toNumber(row.peso) ?? 1,
      pesoPercent: 0,
      nota: nota === null ? null : Math.min(10, Math.max(0, nota)),
      status: nota === null ? "pendente" : "confirmada",
    };
  });
  const average = calculateCurrentAverage(evaluations, system);
  const result = calculateNeededOnNext(evaluations, system, passingScore);
  const good = result.needed === 0;
  const bad = result.needed !== null && result.needed > 10;

  const update = (id: number, patch: Partial<Row>) => setRows((current) => current.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  const weighted = system === "WEIGHTED";

  return (
    <section id="calculadora" aria-labelledby="calc-title" className="mx-auto grid w-full max-w-[1200px] scroll-mt-24 grid-cols-1 gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12 lg:px-10">
      <Reveal className="lg:col-span-5 lg:pt-6">
        <SectionTitle id="calc-title" lead="Digite as notas que já saíram e deixe em branco a prova que falta. É a mesma conta que o app faz, com média simples ou ponderada e a média de aprovação da sua faculdade.">
          Quanto você precisa tirar na próxima prova?
        </SectionTitle>
      </Reveal>

      <Reveal delay={0.08} className="lg:col-span-7">
        <div className="flex flex-col gap-5 rounded-[28px] bg-foreground/[0.035] p-4 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <SegmentedSwitch
              aria-label="Tipo de média"
              value={system}
              onValueChange={setSystem}
              options={[{ value: "ARITHMETIC", label: "Média simples" }, { value: "WEIGHTED", label: "Ponderada" }]}
              className="bg-card"
            />
            <div className="flex items-center gap-2">
              <label htmlFor={`${baseId}-passing`} className="text-sm font-medium">Média para passar</label>
              <Input id={`${baseId}-passing`} inputMode="decimal" value={passing} onChange={(event) => setPassing(event.target.value)} className="w-20 text-center tabular-nums" />
            </div>
          </div>

          <ul className="flex flex-col gap-2">
            {rows.map((row) => (
              <li key={row.id} className={cn("grid items-center gap-2", weighted ? "grid-cols-[minmax(0,1fr)_4.5rem_4.5rem_2.75rem]" : "grid-cols-[minmax(0,1fr)_5.5rem_2.75rem]")}>
                <Input aria-label="Nome da avaliação" value={row.nome} onChange={(event) => update(row.id, { nome: event.target.value })} placeholder="Avaliação" />
                {weighted && (
                  <Input aria-label={`Peso de ${row.nome || "avaliação"}`} inputMode="decimal" value={row.peso} onChange={(event) => update(row.id, { peso: event.target.value })} placeholder="Peso" className="px-2 text-center tabular-nums" />
                )}
                <Input aria-label={`Nota de ${row.nome || "avaliação"}`} inputMode="decimal" value={row.nota} onChange={(event) => update(row.id, { nota: event.target.value })} placeholder="Nota" className="px-2 text-center tabular-nums" />
                <Button type="button" variant="ghost" size="icon-lg" aria-label={`Remover ${row.nome || "avaliação"}`} disabled={rows.length <= 1} onClick={() => setRows((current) => current.filter((item) => item.id !== row.id))} className="size-11 text-muted-foreground">
                  <IconX aria-hidden />
                </Button>
              </li>
            ))}
          </ul>
          <div>
            <Button type="button" variant="outline" disabled={rows.length >= 8} onClick={() => setRows((current) => [...current, { id: nextId.current++, nome: `P${current.length + 1}`, nota: "", peso: "1" }])}>
              <IconPlus aria-hidden /> Adicionar avaliação
            </Button>
          </div>

          {/* aria-live: quem usa leitor de tela ouve o resultado mudar enquanto digita. */}
          <div aria-live="polite" className="grid grid-cols-1 gap-3 rounded-[22px] bg-card p-5 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center sm:gap-6">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Média atual</p>
              <p className="text-4xl font-bold tracking-tight tabular-nums">{average === null ? "—" : comma(average.toFixed(1))}</p>
            </div>
            <div className="sm:border-l sm:border-foreground/[0.08] sm:pl-6">
              <p className="text-xs font-medium text-muted-foreground">{result.description}</p>
              {result.highlight && (
                <p className={cn("text-xl font-bold tracking-tight text-balance tabular-nums sm:text-2xl", good ? "text-affirmative" : bad ? "text-destructive" : "text-primary")}>
                  {comma(result.highlight)}
                </p>
              )}
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            No app as notas ficam guardadas por disciplina, e a conta também vale para prova final.{" "}
            <Link href="/auth/register" className="font-semibold text-primary underline-offset-4 hover:underline">Guardar minhas notas</Link>
          </p>
        </div>
      </Reveal>
    </section>
  );
}
