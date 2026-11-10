"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { IconArrowDown } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AppShot, Fillet } from "./parts";

// Entrada em ordem de leitura (manchete, apoio, ações, print), em CSS: o texto já está no HTML antes do JavaScript.
const enter = (order: number) => ({ className: "animate-landing-enter", style: { animationDelay: `${100 + order * 100}ms` } });

// Cada linha da manchete sobe de dentro de uma máscara, uma depois da outra. É o único momento orquestrado da página.
const LINES = ["Notas, faltas", "e prazos", "da faculdade", "em um lugar só."];

export function LandingHero() {
  const shot = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  // O print começa deitado para trás e endireita enquanto sobe para a folha branca.
  const { scrollYProgress } = useScroll({ target: shot, offset: ["start end", "start 0.25"] });
  const rotateX = useTransform(scrollYProgress, [0, 1], [14, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.92, 1]);

  return (
    <section id="inicio" aria-labelledby="hero-title" className="relative isolate flex min-h-[100svh] flex-col">
      {/* Janela do céu: uma caixa arredondada cuja sombra cor de folha pinta tudo em volta.
          Assim os cantos ficam certos em qualquer largura, sem remendo por breakpoint. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-[1] overflow-hidden">
        <div className="absolute inset-x-[10px] top-[58px] -bottom-24 rounded-[28px] bg-gradient-to-b from-[#10308F]/10 via-[#10308F]/25 to-[#10308F]/45 shadow-[0_0_0_200vmax_var(--card)] sm:inset-x-[14px] sm:top-[62px] sm:rounded-[40px] xl:top-[14px]">
          {/* Em telas largas o header flutua sobre o céu; o recorte central é onde ele se encaixa. */}
          <div className="absolute top-0 left-1/2 hidden h-[60px] w-[1150px] -translate-x-1/2 rounded-b-[32px] bg-card xl:block">
            <Fillet corner="tr" className="top-0 -left-7" />
            <Fillet corner="tl" className="top-0 -right-7" />
          </div>
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col gap-10 px-6 pt-32 sm:px-10 sm:pt-40 lg:px-12">
        <div className="flex flex-col gap-7 text-white">
          <h1 id="hero-title" className="text-[clamp(2.75rem,6.6vw,4.75rem)] leading-[0.98] font-bold tracking-[-0.04em]">
            {LINES.map((line, index) => (
              <span key={line}>
                <span className="block overflow-hidden pb-[0.06em] sm:inline-block sm:align-top">
                  <span className="block animate-landing-line" style={{ animationDelay: `${120 + index * 110}ms` }}>{line}</span>
                </span>
                {/* No celular cada pedaço é uma linha; a partir de sm eles se juntam em duas. */}
                {index % 2 === 1 ? <span className="hidden sm:block" /> : " "}
              </span>
            ))}
          </h1>
          <p className={cn(enter(3).className, "max-w-[48ch] text-lg leading-relaxed text-pretty text-white/85 sm:text-xl")} style={enter(3).style}>
            Disciplinas, provas, tarefas e arquivos do semestre juntos. O app abre mostrando o que vence hoje e calcula quanto falta para você passar.
          </p>
          <div className={cn(enter(4).className, "flex flex-wrap items-center gap-x-3 gap-y-2")} style={enter(4).style}>
            <Button nativeButton={false} variant="secondary" render={<Link href="/auth/register" />} className="h-12 px-7 text-base font-semibold">
              Criar conta grátis
            </Button>
            <Button nativeButton={false} variant="ghost" render={<a href="#calculadora" />} className="h-12 px-5 text-base text-white hover:bg-white/15 hover:text-white">
              Calcular minha média <IconArrowDown aria-hidden />
            </Button>
          </div>
        </div>

        {/* O app de verdade. A base do print desce para cima da folha branca seguinte. */}
        <div ref={shot} className={cn(enter(5).className, "relative z-10 mt-auto -mb-24 [perspective:1600px] sm:-mb-40 lg:-mb-56")} style={enter(5).style}>
          <motion.div style={reduced ? undefined : { rotateX, scale, transformOrigin: "50% 100%" }}>
            <AppShot
              name="visao-hoje"
              priority
              sizes="(min-width: 1280px) 1120px, 100vw"
              className="aspect-[16/10] w-full rounded-[22px] shadow-[0_2px_6px_rgb(20_40_100/0.08),0_40px_80px_-24px_rgb(11_21_48/0.55)] ring-1 ring-white/40 sm:rounded-[32px]"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
