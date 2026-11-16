"use client";

import { Dialog } from "@base-ui/react/dialog";
import { IconChevronLeft, IconChevronRight, IconDownload, IconLoader2, IconPlayerPauseFilled, IconPlayerPlayFilled, IconX } from "@tabler/icons-react";
import { animate, motion, useReducedMotion } from "motion/react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentType, type MouseEvent } from "react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { attachSkyCanvas, setSkyOverride } from "@/components/ui/sky-shader";
import { useWrapped } from "@/hooks/use-wrapped";
import { skyAlongDay } from "@/lib/skies";
import { wrappedCards, type WrappedCard } from "@/lib/wrapped";
import { cn } from "@/lib/utils";

const CARD_MS = 5000;
const HOLD_MS = 350;
const EASE_OUT = [0.16, 1, 0.3, 1] as const;

/** O céu do app atrás dos cartões. A posição (0 manhã .. 1 noite) desliza entre um cartão e outro. */
function StorySky({ position }: { position: number }) {
  const slot = useRef<HTMLDivElement>(null);
  const shown = useRef(position);
  const reduceMotion = useReducedMotion();

  useLayoutEffect(() => {
    setSkyOverride(skyAlongDay(shown.current));
    const detach = slot.current ? attachSkyCanvas(slot.current) : undefined;
    return () => {
      detach?.();
      setSkyOverride(null);
    };
  }, []);
  useEffect(() => {
    if (reduceMotion) {
      shown.current = position;
      setSkyOverride(skyAlongDay(position));
      return;
    }
    const controls = animate(shown.current, position, {
      duration: 0.9,
      ease: EASE_OUT,
      onUpdate: (value) => {
        shown.current = value;
        setSkyOverride(skyAlongDay(value));
      },
    });
    return () => controls.stop();
  }, [position, reduceMotion]);

  // Enquanto o WebGL não carrega (ou sem ele), fica a cor de fundo do céu do cartão.
  return <div ref={slot} aria-hidden="true" className="absolute inset-0 -z-10" style={{ background: skyAlongDay(position).back }} />;
}

function CardBody({ card }: { card: WrappedCard }) {
  const closing = card.id === "fechamento";
  const valueClass = card.id === "abertura"
    ? "text-5xl leading-[1.02] tracking-[-0.03em] text-balance [overflow-wrap:anywhere] sm:text-7xl"
    : (card.value?.length ?? 0) <= 4
      ? "text-[clamp(6rem,34vw,13rem)] leading-[0.9] tracking-[-0.05em] tabular-nums"
      : "text-[clamp(4rem,22vw,9rem)] leading-[0.95] tracking-[-0.04em] tabular-nums";
  return (
    <>
      {closing && <Logo size="md" variant="compact" as="span" className="mb-6 items-start [&>span]:text-white [&_span_span]:text-white/70" />}
      {card.value && <p className={cn("font-bold", valueClass)}>{card.value}</p>}
      <p className="max-w-[24ch] text-xl leading-snug font-medium text-balance text-white/90 sm:text-3xl">{card.text}</p>
      {closing && <p className="mt-2 text-base font-medium text-white/80">planejar.me</p>}
    </>
  );
}

function TapZone({ label, Icon, side, onTap, onHold }: {
  label: string;
  Icon: ComponentType<{ className?: string }>;
  side: "start" | "end";
  onTap: () => void;
  onHold: (held: boolean) => void;
}) {
  const downAt = useRef(0);
  const release = () => onHold(false);
  return (
    <button
      type="button"
      aria-label={label}
      className={cn("group flex flex-1 touch-manipulation items-center outline-none [-webkit-touch-callout:none]", side === "start" ? "justify-start" : "justify-end")}
      onPointerDown={() => {
        downAt.current = Date.now();
        onHold(true);
      }}
      onPointerUp={release}
      onPointerLeave={release}
      onPointerCancel={release}
      onContextMenu={(event) => event.preventDefault()}
      // Teclado (detail 0) sempre avança; toque longo é pausa, não troca de cartão.
      onClick={(event: MouseEvent) => {
        if (event.detail === 0 || Date.now() - downAt.current < HOLD_MS) onTap();
      }}
    >
      <span className="hidden size-11 items-center justify-center rounded-full bg-white/15 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 group-focus-visible:ring-2 group-focus-visible:ring-white md:flex">
        <Icon className="size-6" />
      </span>
    </button>
  );
}

async function saveCard(semesterId: string, card: WrappedCard) {
  const res = await fetch(`/api/wrapped/${encodeURIComponent(semesterId)}/${card.id}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const file = new File([await res.blob()], `planejar-me-${card.id}.png`, { type: "image/png" });
  if (window.matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
    await navigator.share({ files: [file] });
    return;
  }
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function WrappedStory({ semesterId }: { semesterId: string }) {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const { wrapped, error } = useWrapped(semesterId);
  const cards = useMemo(() => (wrapped ? wrappedCards(wrapped) : []), [wrapped]);
  const [index, setIndex] = useState(0);
  const [held, setHeld] = useState(false);
  const [pausedByButton, setPausedByButton] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const fill = useRef<HTMLSpanElement>(null);
  const timer = useRef<Animation | null>(null);

  const last = Math.max(0, cards.length - 1);
  const card = cards[index];
  const autoAdvance = !reduceMotion && index < last;
  const paused = held || pausedByButton || saving;
  const close = () => router.push("/dashboard/visao-hoje");
  const go = useCallback((delta: number) => {
    setSaveError(false);
    setIndex((current) => Math.min(last, Math.max(0, current + delta)));
  }, [last]);

  // O tempo do cartão é a própria barra: quando ela enche, passa para o próximo.
  useEffect(() => {
    if (!autoAdvance || !fill.current) return;
    const animation = fill.current.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: CARD_MS, fill: "forwards" });
    animation.onfinish = () => go(1);
    timer.current = animation;
    return () => {
      animation.cancel();
      timer.current = null;
    };
  }, [autoAdvance, index, go]);
  useEffect(() => {
    if (paused) timer.current?.pause();
    else timer.current?.play();
  }, [paused, index]);

  async function save() {
    if (!card) return;
    setSaving(true);
    setSaveError(false);
    try {
      await saveCard(semesterId, card);
    } catch (reason) {
      if ((reason as Error).name !== "AbortError") setSaveError(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog.Root open onOpenChange={(open) => !open && close()}>
      <Dialog.Portal>
        <Dialog.Popup
          className="fixed inset-0 isolate z-50 overflow-hidden text-white outline-none select-none"
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") go(1);
            if (event.key === "ArrowLeft") go(-1);
          }}
        >
          <StorySky position={cards.length > 1 ? index / last : 0} />
          {/* O topo claro da manhã apagava o texto branco: véu navy, como no SkySplit do celular. */}
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[#10308F]/30" />
          <Dialog.Title className="sr-only">{wrapped ? `Retrospectiva de ${wrapped.semesterName}` : "Retrospectiva do semestre"}</Dialog.Title>

          <div className="mx-auto flex h-full max-w-2xl flex-col px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-8 sm:pt-6">
            {cards.length > 0 && (
              <div className="flex gap-1.5" aria-hidden="true">
                {cards.map((item, position) => (
                  <span key={item.id} className="h-1 flex-1 overflow-hidden rounded-full bg-white/30">
                    <span
                      ref={position === index ? fill : undefined}
                      className="block h-full origin-left rounded-full bg-white"
                      style={{ transform: position < index || (position === index && !autoAdvance) ? "scaleX(1)" : "scaleX(0)" }}
                    />
                  </span>
                ))}
              </div>
            )}

            <div className="mt-3 flex items-center justify-between gap-2">
              <Logo size="xs" variant="compact" as="span" className="items-start [&>span]:text-white [&_span_span]:text-white/70" />
              <div className="flex gap-1">
                {autoAdvance && (
                  <Button variant="ghost" size="icon-lg" className="size-11 text-white hover:bg-white/15 hover:text-white"
                    aria-label={pausedByButton ? "Continuar" : "Pausar"} onClick={() => setPausedByButton((value) => !value)}>
                    {pausedByButton ? <IconPlayerPlayFilled /> : <IconPlayerPauseFilled />}
                  </Button>
                )}
                <Button variant="ghost" size="icon-lg" className="size-11 text-white hover:bg-white/15 hover:text-white" aria-label="Fechar e voltar para a Visão hoje" onClick={close}>
                  <IconX />
                </Button>
              </div>
            </div>

            <div className="relative min-h-0 flex-1">
              {card ? (
                <>
                  <div className="absolute inset-0 flex">
                    <TapZone side="start" label="Cartão anterior" Icon={IconChevronLeft} onTap={() => go(-1)} onHold={setHeld} />
                    <TapZone side="end" label="Próximo cartão" Icon={IconChevronRight} onTap={() => go(1)} onHold={setHeld} />
                  </div>
                  <div aria-live="polite" className="pointer-events-none relative flex h-full flex-col justify-end">
                    <motion.section
                      key={card.id}
                      role="region"
                      aria-roledescription="cartão"
                      aria-label={`Cartão ${index + 1} de ${cards.length}`}
                      initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.45, ease: EASE_OUT }}
                      className="flex flex-col gap-3 pb-8 sm:pb-12"
                    >
                      <CardBody card={card} />
                    </motion.section>
                  </div>
                </>
              ) : (
                <p role="status" className="flex h-full items-end pb-12 text-2xl font-bold tracking-tight text-balance">
                  {error ? "Não foi possível carregar a retrospectiva. Tente de novo em instantes." : "Montando a sua retrospectiva…"}
                </p>
              )}
            </div>

            {card && (
              <div className="flex flex-col items-start gap-2">
                <Button variant="secondary" className="h-12 px-5 text-foreground shadow-[0_0_0_6px_rgb(255_255_255/0.14),0_12px_40px_-8px_rgb(255_255_255/0.55)]" onClick={save} disabled={saving}>
                  {saving ? <IconLoader2 className="animate-spin" /> : <IconDownload />}
                  {saving ? "Gerando imagem…" : "Salvar para o story"}
                </Button>
                <p aria-live="polite" className="min-h-5 text-sm text-white/90">{saveError ? "Não foi possível gerar a imagem. Tente de novo." : ""}</p>
              </div>
            )}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
