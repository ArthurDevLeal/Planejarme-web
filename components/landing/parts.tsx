"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export const EASE = [0.16, 1, 0.3, 1] as const;

/** Canto côncavo: um quadrado branco com um quarto de círculo vazado. É o que faz os recortes da janela do céu. */
export function Fillet({ corner, size = 28, className }: { corner: "tl" | "tr" | "bl" | "br"; size?: number; className?: string }) {
  // O centro do círculo fica no canto oposto ao que se quer arredondar para dentro.
  const center = { tl: "100% 100%", tr: "0 100%", bl: "100% 0", br: "0 0" }[corner];
  return (
    <span
      aria-hidden="true"
      className={cn("pointer-events-none absolute", className)}
      style={{ width: size, height: size, background: `radial-gradient(circle at ${center}, transparent ${size - 0.5}px, var(--card) ${size}px)` }}
    />
  );
}

/** Entra uma vez, quando chega na tela. Com movimento reduzido o MotionConfig da página tira o deslocamento. */
export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.45, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

const SHOTS = {
  "visao-hoje": "Tela Visão hoje do Planejar.me: aulas do dia com horário, e o resumo de média e faltas de cada disciplina.",
  "visao-hoje-tarefas": "Visão hoje do Planejar.me rolada até as tarefas: entregas da semana com prazo e o resumo das disciplinas.",
  calendario: "Calendário unificado do Planejar.me na visão de semana, com aulas coloridas por disciplina e a agenda do dia.",
  faltas: "Registro de faltas do Planejar.me, com as faltas de cada disciplina contra o limite permitido.",
  arquivos: "Meus arquivos no Planejar.me: uma pasta por disciplina e a barra de armazenamento usado.",
  disciplina: "Página de uma disciplina no Planejar.me, com nota atual, faltas, próxima avaliação e o gráfico de evolução das notas.",
  estatisticas: "Estatísticas do Planejar.me: evolução das notas, média por disciplina e entregas no prazo.",
  calculadora: "Calculadora de média do Planejar.me com as avaliações de uma disciplina.",
} as const;
export type Shot = keyof typeof SHOTS;

/**
 * Print real do app (2880×1800, capturado por scripts/capture-landing.mjs).
 * `focus` escolhe a parte que aparece quando a moldura é mais estreita ou mais baixa que o print; `zoom` aproxima.
 */
export function AppShot({ name, className, focus = "left top", zoom = 1, priority = false, sizes = "(min-width: 1024px) 60vw, 100vw" }: { name: Shot; className?: string; focus?: string; zoom?: number; priority?: boolean; sizes?: string }) {
  return (
    <div className={cn("relative overflow-hidden bg-[#D8E5FF]", className)}>
      {/* `zoom` aproxima o print a partir do ponto de `focus`, para o detalhe ficar legível numa moldura pequena. */}
      <Image src={`/landing/${name}.webp`} alt={SHOTS[name]} fill priority={priority} sizes={sizes} className="object-cover" style={{ objectPosition: focus, transform: zoom === 1 ? undefined : `scale(${zoom})`, transformOrigin: focus }} />
    </div>
  );
}

/** Lugar de uma mídia que ainda não existe. Vermelho de propósito: não é para passar despercebido (ver ASSETS-NEEDED.md). */
export function MissingAsset({ file, className }: { file: string; className?: string }) {
  return (
    <div role="img" aria-label={`Imagem pendente: ${file}`} className={cn("flex items-end bg-[#E5484D] p-4 text-xs font-semibold text-white", className)}>
      {file}
    </div>
  );
}

export function SectionTitle({ children, lead, className, id }: { children: ReactNode; lead?: ReactNode; className?: string; id?: string }) {
  return (
    <div className={cn("flex max-w-2xl flex-col gap-4", className)}>
      <h2 id={id} className="text-[clamp(2rem,4vw,3.25rem)] leading-[1.05] font-bold tracking-[-0.02em] text-balance">{children}</h2>
      {lead && <p className="max-w-[60ch] text-lg leading-relaxed text-pretty text-muted-foreground">{lead}</p>}
    </div>
  );
}
