"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { IconArrowDown, IconCalendarX, IconChecklist, IconNotes, type Icon } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AppShot, Fillet } from "./parts";

// Entrada em ordem de leitura (manchete, apoio, ações, print), em CSS: o texto já está no HTML antes do JavaScript.
const enter = (order: number) => ({ className: "animate-landing-enter", style: { animationDelay: `${100 + order * 100}ms` } });

/** Ícone dentro da frase, do tamanho da letra: um disco de céu mais claro com o traço branco. */
function Inline({ icon: IconShape }: { icon: Icon }) {
  return (
    <span aria-hidden="true" className="mr-[0.18em] inline-grid size-[0.82em] translate-y-[0.08em] place-items-center rounded-full bg-white/20 align-baseline ring-1 ring-white/30">
      <IconShape className="size-[0.5em]" stroke={2} />
    </span>
  );
}

const Line = ({ children }: { children: ReactNode }) => <span className="block">{children}</span>;

export function LandingHero() {
  return (
    <section id="inicio" aria-labelledby="hero-title" className="relative flex min-h-[100svh] flex-col border-x-[10px] border-t-[10px] border-card sm:border-x-[14px] sm:border-t-[14px]">
      {/* Moldura da janela do céu: cantos de cima arredondados e, em telas largas, o recorte central onde o header se encaixa.
          Abaixo de 1280px o header ocupa a largura toda, então o recorte vira uma faixa branca inteira. */}
      <Fillet corner="tl" size={40} className="top-0 left-0" />
      <Fillet corner="tr" size={40} className="top-0 right-0" />
      <div aria-hidden="true" className="absolute top-0 left-1/2 hidden h-[60px] w-[1150px] -translate-x-1/2 rounded-b-[32px] bg-card xl:block">
        <Fillet corner="tr" className="top-0 -left-7" />
        <Fillet corner="tl" className="top-0 -right-7" />
      </div>
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[58px] bg-card sm:h-[62px] xl:hidden" />

      {/* Escurece de leve a base do céu para o texto branco manter contraste em qualquer hora. */}
      <div aria-hidden="true" className="absolute inset-0 -z-[1] bg-gradient-to-b from-[#10308F]/10 via-[#10308F]/25 to-[#10308F]/45" />

      <div className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col gap-10 px-5 pt-28 sm:px-8 sm:pt-36 lg:px-10">
        <div className="flex flex-col gap-6 text-white">
          <h1 id="hero-title" className={cn(enter(0).className, "text-[clamp(2.5rem,6.4vw,5.5rem)] leading-[1.02] font-bold tracking-[-0.03em]")} style={enter(0).style}>
            <Line><Inline icon={IconNotes} />Notas, <Inline icon={IconCalendarX} />faltas</Line>
            <Line>e <Inline icon={IconChecklist} />prazos da faculdade</Line>
            <Line>em um lugar só.</Line>
          </h1>
          <p className={cn(enter(1).className, "max-w-[54ch] text-lg leading-relaxed text-pretty text-white/90 sm:text-xl")} style={enter(1).style}>
            O Planejar.me junta as disciplinas, as provas, as tarefas e os arquivos do semestre. Abre mostrando o que vence hoje e calcula quanto falta para você passar.
          </p>
          <div className={cn(enter(2).className, "flex flex-wrap items-center gap-x-3 gap-y-2")} style={enter(2).style}>
            <Button
              nativeButton={false}
              variant="secondary"
              render={<Link href="/auth/register" />}
              className="h-12 px-7 text-base font-semibold shadow-[0_0_0_6px_rgb(255_255_255/0.14),0_12px_40px_-8px_rgb(255_255_255/0.55)]"
            >
              Criar conta grátis
            </Button>
            <Button nativeButton={false} variant="ghost" render={<a href="#calculadora" />} className="h-12 px-5 text-base text-white hover:bg-white/15 hover:text-white">
              Calcular minha média <IconArrowDown aria-hidden />
            </Button>
          </div>
        </div>

        {/* O app de verdade. A base do print desce para cima da folha branca seguinte. */}
        <div className={cn(enter(3).className, "relative z-10 mt-auto -mb-24 sm:-mb-40 lg:-mb-56")} style={enter(3).style}>
          <AppShot
            name="visao-hoje"
            priority
            sizes="(min-width: 1280px) 1120px, 100vw"
            className="aspect-[16/10] w-full rounded-[22px] shadow-[0_2px_6px_rgb(20_40_100/0.08),0_40px_80px_-24px_rgb(11_21_48/0.55)] ring-1 ring-white/40 sm:rounded-[32px]"
          />
        </div>
      </div>
    </section>
  );
}
