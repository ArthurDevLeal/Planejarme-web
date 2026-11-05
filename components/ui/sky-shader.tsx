"use client";

import { useReducedMotion } from "motion/react";
import dynamic from "next/dynamic";
import { useSyncExternalStore, type ReactNode } from "react";
import { Logo } from "./logo";
import { SmoothBox } from "./smooth-box";

// WebGL não roda no servidor; o fill do SmoothBox cobre a carga e navegadores sem WebGL.
const GrainGradient = dynamic(() => import("@paper-design/shaders-react").then((mod) => mod.GrainGradient), {
  ssr: false,
});

// Mesmo relógio do céu da página (data-sky em app/layout.tsx), sempre escuro o bastante para texto branco.
const SKIES: Record<string, { back: string; colors: string[] }> = {
  manha: { back: "#123A9E", colors: ["#2F6BFF", "#3FA8FF", "#8FD0FF"] },
  tarde: { back: "#10308F", colors: ["#245CF0", "#2F6BFF", "#6FA4FF"] },
  noite: { back: "#1B2478", colors: ["#2F4BDB", "#4B5BEA", "#8C93F0"] },
};

const subscribe = () => () => {};

function useSkyName() {
  return useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.sky ?? "tarde",
    () => "tarde",
  );
}

interface SkyShaderProps {
  className?: string;
  innerClassName?: string;
  children?: ReactNode;
}

export function SkyShader({ className, innerClassName, children }: SkyShaderProps) {
  const skyName = useSkyName();
  const reduceMotion = useReducedMotion();
  const sky = SKIES[skyName] ?? SKIES.tarde;

  return (
    <SmoothBox
      radius={26}
      border={0}
      borderTop="transparent"
      borderBottom="transparent"
      fill={sky.back}
      className={className}
      innerClassName={`relative isolate overflow-hidden ${innerClassName ?? ""}`}
    >
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <GrainGradient
          colors={sky.colors}
          colorBack={sky.back}
          shape="wave"
          softness={1}
          intensity={0.35}
          noise={0.3}
          rotation={180}
          speed={reduceMotion ? 0 : 0.35}
          style={{ width: "100%", height: "100%" }}
        />
      </div>
      {children}
    </SmoothBox>
  );
}

const GREETING: Record<string, string> = { manha: "Bom dia", tarde: "Boa tarde", noite: "Boa noite" };

/** Título das telas do dashboard. */
export function SkyBanner({ title, message, large }: { title: string; message?: string; large?: boolean }) {
  return (
    <SkyShader className={large ? "h-44 sm:h-52" : "h-40 sm:h-36"}>
      <div className="flex h-full flex-col justify-end bg-[#10308F]/35 p-5 text-white sm:px-8 sm:py-6">
        <h2 className={`animate-page-enter font-bold tracking-tight text-balance text-white [overflow-wrap:anywhere] ${large ? "text-3xl sm:text-4xl xl:text-5xl" : "text-2xl sm:text-3xl xl:text-4xl"}`}>
          {title}
        </h2>
        {message && <p className="mt-1.5 max-w-3xl animate-page-enter text-sm text-white/85 sm:text-base">{message}</p>}
      </div>
    </SkyShader>
  );
}

/** Saudação da Visão hoje, pelo mesmo relógio do céu. */
export function SkyGreeting({ name, message }: { name?: string; message?: string }) {
  const greeting = GREETING[useSkyName()] ?? GREETING.tarde;
  const firstName = name?.trim().split(/\s+/)[0];
  return <SkyBanner large title={firstName ? `${greeting}, ${firstName}.` : `${greeting}.`} message={message} />;
}

const DEFAULT_TITLE = "Seu semestre inteiro, em um lugar só.";
const DEFAULT_SUBTITLE = "Prazos, notas, faltas e arquivos.";

interface SkySplitProps {
  title?: string;
  subtitle?: string;
  /** Prende a tela à altura da janela para o conteúdo rolar por dentro. */
  fitViewport?: boolean;
  children: ReactNode;
}

/**
 * Padrão das telas fora do painel: conteúdo no branco e o céu com uma frase grande.
 * No celular o céu vai para o topo e leva o logo em branco.
 */
export function SkySplit({ title = DEFAULT_TITLE, subtitle = DEFAULT_SUBTITLE, fitViewport, children }: SkySplitProps) {
  return (
    <div className={`flex min-h-dvh w-full p-2 sm:p-3 lg:p-4 ${fitViewport ? "lg:h-dvh" : ""}`}>
      <SmoothBox
        radius={32}
        lift
        fill="var(--card)"
        className="flex w-full min-w-0 flex-1"
        boxClassName="w-full"
        innerClassName="grid w-full grid-rows-[auto_1fr] gap-2 p-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:grid-rows-1"
      >
        <SkyStatement title={title} subtitle={subtitle} />
        {children}
      </SmoothBox>
    </div>
  );
}

function SkyStatement({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <SkyShader className="h-56 sm:h-72 lg:order-last lg:h-auto">
      <div className="flex h-full flex-col justify-between p-5 text-white max-lg:bg-[#10308F]/35 sm:p-8 lg:justify-end lg:p-10 xl:p-14">
        <Logo size="xs" variant="compact" className="items-start lg:hidden [&_h1]:text-white [&_span]:text-white" />
        <div>
          <p className="max-w-[14ch] animate-page-enter text-3xl font-bold tracking-tight text-balance [overflow-wrap:anywhere] sm:text-4xl lg:text-5xl xl:text-6xl">
            {title}
          </p>
          <p className="mt-2 animate-page-enter text-sm text-white/85 lg:mt-4 lg:text-base">{subtitle}</p>
        </div>
      </div>
    </SkyShader>
  );
}
