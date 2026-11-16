// Paletas do céu (Sky Shader). Ficam fora do "use client" para o servidor também usar (PNG do Wrapped).
export type Sky = { back: string; colors: string[] };

export const SKIES: Record<string, Sky> = {
  manha: { back: "#123A9E", colors: ["#2F6BFF", "#3FA8FF", "#8FD0FF"] },
  tarde: { back: "#10308F", colors: ["#245CF0", "#2F6BFF", "#6FA4FF"] },
  noite: { back: "#1B2478", colors: ["#2F4BDB", "#4B5BEA", "#8C93F0"] },
};

const channels = (hex: string) => [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));
const mix = (from: string, to: string, amount: number) =>
  `#${channels(from).map((value, index) => Math.round(value + (channels(to)[index] - value) * amount).toString(16).padStart(2, "0")).join("")}`;

export function mixSky(from: Sky, to: Sky, amount: number): Sky {
  return { back: mix(from.back, to.back, amount), colors: from.colors.map((color, index) => mix(color, to.colors[index], amount)) };
}

/** Um dia inteiro em 0..1: manhã no começo, tarde no meio, noite no fim. */
export function skyAlongDay(progress: number): Sky {
  const p = Math.min(1, Math.max(0, progress));
  return p <= 0.5 ? mixSky(SKIES.manha, SKIES.tarde, p * 2) : mixSky(SKIES.tarde, SKIES.noite, (p - 0.5) * 2);
}
