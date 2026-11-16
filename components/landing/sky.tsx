"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { useMotionValueEvent, useScroll } from "motion/react";
import { attachSkyCanvas, setSkyOverride, SKIES, type Sky } from "@/components/ui/sky-shader";
import { mixSky } from "@/lib/skies";

// O dia da página: manhã no topo, tarde nos recursos, noite na seção escura e manhã de novo no fim.
// Os pontos são frações do scroll total; a noite fica parada num trecho para a seção escura inteira ser noite.
const DAY: [number, Sky][] = [
  [0, SKIES.manha],
  [0.3, SKIES.tarde],
  [0.5, SKIES.noite],
  [0.62, SKIES.noite],
  [0.9, SKIES.manha],
  [1, SKIES.manha],
];

export function skyAt(progress: number): Sky {
  const next = DAY.findIndex(([stop]) => stop >= progress);
  if (next <= 0) return DAY[0][1];
  const [fromStop, from] = DAY[next - 1];
  const [toStop, to] = DAY[next];
  const amount = (progress - fromStop) / (toStop - fromStop);
  return mixSky(from, to, amount);
}

/** O céu do app, fixo atrás da landing. As folhas brancas passam por cima; onde não há folha, ele aparece. */
export function LandingSky() {
  const slot = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll();
  const step = useRef(-1);

  useLayoutEffect(() => {
    if (slot.current) return attachSkyCanvas(slot.current);
  }, []);
  useEffect(() => {
    setSkyOverride(skyAt(0));
    return () => setSkyOverride(null);
  }, []);
  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    // 80 degraus bastam para a troca parecer contínua sem redesenhar a cada pixel de scroll.
    const current = Math.round(progress * 80);
    if (current === step.current) return;
    step.current = current;
    setSkyOverride(skyAt(current / 80));
  });

  return (
    <div
      ref={slot}
      aria-hidden="true"
      className="fixed inset-0 -z-10"
      // Enquanto o WebGL não carrega (ou sem ele), fica o céu da manhã em degradê simples.
      style={{ background: `linear-gradient(180deg, ${SKIES.manha.colors[1]}, ${SKIES.manha.back})` }}
    />
  );
}
