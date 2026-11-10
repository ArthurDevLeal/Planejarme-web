"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import {
  IconCalendarEvent,
  IconCalendarX,
  IconChartBar,
  IconFolder,
  IconShare,
  IconTrash,
  type Icon,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { AppShot, Fillet, Reveal, SectionTitle, type Shot } from "./parts";

const LINES = ["O prazo estava no grupo da turma.", "A nota, no portal da faculdade.", "O PDF, em algum lugar do Drive."];

function LitLine({ progress, index, children }: { progress: MotionValue<number>; index: number; children: string }) {
  // Cada frase acende no seu terço do percurso. Apagada fica em navy a 45%: 3,2:1 sobre branco, o mínimo para texto grande.
  const opacity = useTransform(progress, [index / LINES.length, (index + 0.8) / LINES.length], [0.45, 1]);
  return <motion.span style={{ opacity }} className="block">{children}</motion.span>;
}

/** O problema, em três frases que acendem com o scroll. É o único bloco da página com esse efeito. */
export function LandingProblem() {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });

  return (
    <section aria-labelledby="problem-title" className="mx-auto grid w-full max-w-[1200px] grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:px-10">
      <div className="flex flex-col gap-8 lg:col-span-7">
        <p ref={ref} id="problem-title" className="text-[clamp(1.875rem,4.4vw,3.5rem)] leading-[1.1] font-bold tracking-[-0.02em]">
          {LINES.map((line, index) =>
            reduced ? <span key={line} className="block">{line}</span> : <LitLine key={line} progress={scrollYProgress} index={index}>{line}</LitLine>,
          )}
        </p>
        <p className="max-w-[52ch] text-lg leading-relaxed text-pretty text-muted-foreground">
          No Planejar.me cada disciplina tem uma página só dela, com as avaliações, as tarefas, os horários e os arquivos. Você para de procurar e passa a abrir.
        </p>
      </div>

      {/* Foto com o app por cima. A foto ainda não existe: o quadrado vermelho marca o lugar (ASSETS-NEEDED.md). */}
      <Reveal className="relative lg:col-span-5">
        {/* Enquanto a foto (public/landing/foto-estudo.jpg, ASSETS-NEEDED.md) não chega, um pedaço do céu da manhã segura a composição. */}
        <div aria-hidden="true" className="aspect-[4/5] w-[78%] rounded-[32px] bg-[linear-gradient(160deg,#7FA8FF,#2F5BE0_55%,#10308F)]" />
        <AppShot
          name="disciplina"
          focus="62% 42%"
          zoom={1.7}
          sizes="(min-width: 1024px) 720px, 130vw"
          className="absolute right-0 bottom-8 aspect-[5/4] w-[72%] rounded-[22px] shadow-[0_2px_6px_rgb(20_40_100/0.06),0_24px_48px_-16px_rgb(20_40_100/0.35)] ring-1 ring-foreground/[0.07]"
        />
      </Reveal>
    </section>
  );
}

type Tile = { title: string; text: string; icon: Icon; shot?: Shot; focus?: string; zoom?: number; span: string; frame?: string; notch?: boolean };

// Tamanhos diferentes de propósito: o calendário é a peça grande porque é onde o semestre inteiro aparece de uma vez.
const TILES: Tile[] = [
  {
    title: "Aulas, provas e entregas na mesma grade",
    text: "Cada disciplina tem uma cor. A semana abre com o que é de hoje, e clicar numa hora vazia cria o evento ali.",
    icon: IconCalendarEvent, shot: "calendario", focus: "50% 72%", zoom: 1.45, span: "lg:col-span-7 lg:row-span-2", frame: "aspect-[4/3] lg:aspect-auto lg:flex-1", notch: true,
  },
  {
    title: "Faltas contra o limite",
    text: "O app soma as faltas de cada disciplina e avisa antes de você chegar no limite da faculdade.",
    icon: IconCalendarX, shot: "faltas", focus: "60% 70%", zoom: 1.6, span: "lg:col-span-5", frame: "aspect-[16/9]",
  },
  {
    title: "Arquivos por disciplina",
    text: "Imagens são comprimidas no envio e o mesmo arquivo enviado duas vezes ocupa espaço uma vez só.",
    icon: IconFolder, shot: "arquivos", focus: "45% 62%", zoom: 1.6, span: "lg:col-span-5", frame: "aspect-[16/9]",
  },
  {
    title: "Evolução das notas",
    text: "Uma linha por disciplina, a média contra a nota de aprovação e as entregas feitas no prazo.",
    icon: IconChartBar, shot: "estatisticas", focus: "55% 95%", zoom: 1.5, span: "lg:col-span-6", frame: "aspect-[16/9]", notch: true,
  },
  {
    title: "Compartilhe com a turma",
    text: "Gere um link com prazo para a pasta de uma disciplina. Quem recebe abre sem precisar de conta.",
    icon: IconShare, span: "lg:col-span-3",
  },
  {
    title: "Apagou sem querer?",
    text: "Tarefas, arquivos e pastas ficam 30 dias na lixeira antes de sumirem.",
    icon: IconTrash, span: "lg:col-span-3",
  },
];

export function LandingFeatures() {
  return (
    <section id="recursos" aria-labelledby="features-title" className="mx-auto flex w-full max-w-[1200px] scroll-mt-24 flex-col gap-10 px-5 sm:px-8 lg:px-10">
      <Reveal>
        <SectionTitle id="features-title" lead="Os prints abaixo são do app, com uma conta de exemplo.">O que tem dentro</SectionTitle>
      </Reveal>
      <ul className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
        {TILES.map((tile, index) => (
          <li key={tile.title} className={cn("flex", tile.span)}>
            <Reveal delay={(index % 3) * 0.06} className="relative flex w-full flex-col gap-5 overflow-hidden rounded-[28px] bg-foreground/[0.035] p-5 sm:p-6">
              {tile.notch && (
                // Recorte no canto: o ícone mora num pedaço branco tirado da peça.
                <div aria-hidden="true" className="absolute top-0 right-0 grid size-16 place-items-center rounded-bl-[28px] bg-card">
                  <Fillet corner="tr" className="top-0 -left-7" />
                  <Fillet corner="tr" className="right-0 -bottom-7" />
                  <tile.icon className="size-6 text-primary" stroke={1.8} />
                </div>
              )}
              <div className={cn("flex flex-col gap-2", tile.notch && "pr-14")}>
                {!tile.notch && <tile.icon className="size-6 text-primary" stroke={1.8} aria-hidden />}
                <h3 className="text-xl font-bold tracking-tight text-balance">{tile.title}</h3>
                <p className="max-w-[46ch] text-[0.95rem] leading-relaxed text-pretty text-muted-foreground">{tile.text}</p>
              </div>
              {tile.shot && (
                <AppShot name={tile.shot} focus={tile.focus} zoom={tile.zoom} sizes="(min-width: 1024px) 1000px, 160vw" className={cn("mt-auto w-full rounded-[18px] ring-1 ring-foreground/[0.07]", tile.frame)} />
              )}
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** A única seção escura: o céu da noite aparece inteiro e a Visão hoje é o assunto. */
export function LandingNight() {
  return (
    <section aria-labelledby="night-title" className="relative">
      <div aria-hidden="true" className="absolute inset-0 -z-[1] bg-[#0B1530]/55" />
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-12 px-5 py-24 text-white sm:px-8 lg:px-10 lg:py-32">
        <Reveal className="flex max-w-3xl flex-col gap-5 lg:ml-auto lg:text-right">
          <h2 id="night-title" className="text-[clamp(2.25rem,5.4vw,4.5rem)] leading-[1.03] font-bold tracking-[-0.03em] text-balance">Domingo, 23h. O que vence amanhã?</h2>
          <p className="max-w-[56ch] text-lg leading-relaxed text-pretty text-white/85 lg:ml-auto">
            A Visão hoje é a primeira tela do app. Ela mostra as aulas do dia, as entregas da semana e qual disciplina está perto do limite de faltas, sem você precisar procurar.
          </p>
        </Reveal>
        <Reveal delay={0.08}>
          <AppShot name="visao-hoje-tarefas" focus="left top" sizes="(min-width: 1280px) 1120px, 100vw" className="aspect-[16/10] w-full rounded-[22px] shadow-[0_40px_80px_-24px_rgb(0_0_0/0.6)] ring-1 ring-white/25 sm:rounded-[32px]" />
        </Reveal>
      </div>
    </section>
  );
}
