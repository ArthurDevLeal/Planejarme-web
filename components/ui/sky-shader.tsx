"use client";

import { useReducedMotion } from "motion/react";
import dynamic from "next/dynamic";
import { useLayoutEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Logo } from "./logo";
import { SmoothBox } from "./smooth-box";

const GrainGradient = dynamic(() => import("@paper-design/shaders-react").then((mod) => mod.GrainGradient), {
  ssr: false,
});

export type Sky = { back: string; colors: string[] };

export const SKIES: Record<string, Sky> = {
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

// A landing troca o relógio pelo scroll: enquanto houver um céu imposto, ele vale no lugar do céu da hora.
let skyOverride: Sky | null = null;
const overrideListeners = new Set<() => void>();
const subscribeOverride = (listener: () => void) => {
  overrideListeners.add(listener);
  return () => void overrideListeners.delete(listener);
};
export function setSkyOverride(sky: Sky | null) {
  skyOverride = sky;
  overrideListeners.forEach((listener) => listener());
}

let canvasHost: HTMLDivElement | null = null;

function getCanvasHost() {
  if (!canvasHost) {
    canvasHost = document.createElement("div");
    canvasHost.className = "size-full";
  }
  return canvasHost;
}

export function SkyCanvas() {
  const skyName = useSkyName();
  const reduceMotion = useReducedMotion();
  const host = useSyncExternalStore(subscribe, getCanvasHost, () => null);
  const imposed = useSyncExternalStore(subscribeOverride, () => skyOverride, () => null);
  const sky = imposed ?? SKIES[skyName] ?? SKIES.tarde;
  if (!host) return null;

  return createPortal(
    <GrainGradient
      colors={sky.colors}
      colorBack={sky.back}
      shape="wave"
      softness={1}
      intensity={0.2}
      noise={0.12}
      rotation={180}
      speed={reduceMotion ? 0 : 0.22}
      minPixelRatio={1}
      // O grão é desenhado por pixel do canvas: com teto baixo ele é ampliado e vira pixel grosso. 1920×1200 deixa fino em tela cheia.
      maxPixelCount={1920 * 1200}
      style={{ width: "100%", height: "100%" }}
    />,
    host,
  );
}

interface SkyShaderProps {
  className?: string;
  innerClassName?: string;
  still?: boolean;
  children?: ReactNode;
}

/** Põe o canvas único do céu dentro de `slot` e devolve a função que o tira de lá. */
export function attachSkyCanvas(slot: HTMLElement) {
  const host = getCanvasHost();
  slot.appendChild(host);
  return () => {
    if (host.parentElement === slot) host.remove();
  };
}

export function SkyShader({ className, innerClassName, still, children }: SkyShaderProps) {
  const sky = SKIES[useSkyName()] ?? SKIES.tarde;
  const slotRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const slot = slotRef.current;
    if (still || !slot) return;
    const host = getCanvasHost();
    slot.appendChild(host);
    return () => {
      if (host.parentElement === slot) host.remove();
    };
  }, [still]);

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
      <div
        ref={slotRef}
        aria-hidden="true"
        className="absolute inset-0 -z-10"
        style={still ? {
          background: `radial-gradient(90% 130% at 80% 110%, ${sky.colors[2]}, transparent 70%), radial-gradient(90% 120% at 15% 0%, ${sky.colors[1]}, transparent 75%), ${sky.colors[0]}`,
        } : undefined}
      />
      {children}
    </SmoothBox>
  );
}

const GREETING: Record<string, string> = { manha: "Bom dia", tarde: "Boa tarde", noite: "Boa noite" };

export function SkyText({ title, message, large }: { title: string; message?: string; large?: boolean }) {
  return (
    <>
      <h2 className={`animate-page-enter font-bold tracking-tight text-balance text-white [overflow-wrap:anywhere] ${large ? "text-3xl sm:text-4xl xl:text-5xl" : "text-2xl sm:text-3xl xl:text-4xl"}`}>
        {title}
      </h2>
      {message && <p className="mt-1.5 max-w-3xl animate-page-enter text-sm text-white/85 sm:text-base">{message}</p>}
    </>
  );
}

export function useSkyGreeting(name?: string) {
  const greeting = GREETING[useSkyName()] ?? GREETING.tarde;
  const firstName = name?.trim().split(/\s+/)[0];
  return firstName ? `${greeting}, ${firstName}.` : `${greeting}.`;
}

const DEFAULT_TITLE = "Seu semestre inteiro, em um lugar só.";
const DEFAULT_SUBTITLE = "Prazos, notas, faltas e arquivos.";

interface SkySplitProps {
  title?: string;
  subtitle?: string;
  fitViewport?: boolean;
  children: ReactNode;
}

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
