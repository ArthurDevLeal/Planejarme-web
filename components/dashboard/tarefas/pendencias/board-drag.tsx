"use client";

import { motion, useReducedMotion } from "motion/react";
import { useCallback, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";
import type { BoardStatus, BoardTask } from "./board-data";

export interface BoardDragState {
  task: BoardTask;
  width: number;
  height: number;
  over: BoardStatus | null;
}

const DRAG_DISTANCE = 6;
const TOUCH_HOLD_MS = 250;

function columnUnder(x: number, y: number) {
  const column = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-column-status]");
  return (column?.dataset.columnStatus as BoardStatus | undefined) ?? null;
}

/** Arraste por ponteiro: funciona com mouse e, segurando o dedo, no toque. Esc cancela. */
export function useBoardDrag(onDrop: (id: string, status: BoardStatus) => void) {
  const [drag, setDrag] = useState<BoardDragState | null>(null);
  const ghost = useRef<HTMLDivElement | null>(null);
  const place = useRef<() => void>(() => {});

  // A posição vai direto no estilo: seguir o cursor não pode re-renderizar o quadro.
  const ghostRef = useCallback((element: HTMLDivElement | null) => {
    ghost.current = element;
    place.current();
  }, []);

  function startDrag(event: ReactPointerEvent<HTMLElement>, task: BoardTask) {
    if (task.syncing || event.button !== 0) return;
    if ((event.target as Element).closest('[data-slot="checkbox"]')) return;

    const rect = event.currentTarget.getBoundingClientRect();
    const isTouch = event.pointerType === "touch";
    const origin = { x: event.clientX, y: event.clientY };
    const grab = { x: origin.x - rect.left, y: origin.y - rect.top };
    let position = origin;
    let over: BoardStatus | null = null;
    let active = false;

    place.current = () => {
      if (ghost.current) ghost.current.style.transform = `translate(${position.x - grab.x}px, ${position.y - grab.y}px)`;
    };

    function begin() {
      active = true;
      setDrag({ task, width: rect.width, height: rect.height, over: null });
    }
    const hold = isTouch ? setTimeout(begin, TOUCH_HOLD_MS) : undefined;

    function onMove(moveEvent: PointerEvent) {
      position = { x: moveEvent.clientX, y: moveEvent.clientY };
      if (!active) {
        const distance = Math.hypot(position.x - origin.x, position.y - origin.y);
        if (distance <= DRAG_DISTANCE) return;
        if (isTouch) finish(false); // Moveu antes de segurar: é rolagem da página.
        else begin();
        return;
      }
      place.current();
      const next = columnUnder(position.x, position.y);
      if (next !== over) {
        over = next;
        setDrag((current) => current && { ...current, over: next });
      }
    }
    function blockScroll(touchEvent: TouchEvent) {
      if (active) touchEvent.preventDefault();
    }
    function onKeyDown(keyEvent: KeyboardEvent) {
      if (keyEvent.key === "Escape") finish(false);
    }
    const onUp = () => finish(true);
    const onCancel = () => finish(false);

    function finish(drop: boolean) {
      clearTimeout(hold);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      window.removeEventListener("touchmove", blockScroll);
      window.removeEventListener("keydown", onKeyDown);
      if (!active) return;
      setDrag(null);
      // O clique que encerra o arraste não pode abrir o drawer.
      const swallow = (clickEvent: MouseEvent) => clickEvent.stopPropagation();
      window.addEventListener("click", swallow, { capture: true, once: true });
      setTimeout(() => window.removeEventListener("click", swallow, { capture: true }), 0);
      if (drop && over) onDrop(task.id, over);
    }

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
    window.addEventListener("touchmove", blockScroll, { passive: false });
    window.addEventListener("keydown", onKeyDown);
  }

  return { drag, ghostRef, startDrag };
}

/** O card descolado do quadro, seguindo o cursor. */
export function BoardDragGhost({ drag, ghostRef }: { drag: BoardDragState; ghostRef: (element: HTMLDivElement | null) => void }) {
  const reduceMotion = useReducedMotion();

  return createPortal(
    <div ref={ghostRef} aria-hidden="true" className="pointer-events-none fixed top-0 left-0 z-50" style={{ width: drag.width }}>
      <motion.div
        initial={reduceMotion ? false : { scale: 1, rotate: 0 }}
        animate={{ scale: 1.04, rotate: reduceMotion ? 0 : 2.5 }}
        transition={{ type: "spring", stiffness: 420, damping: 26 }}
        className="flex items-start gap-3 rounded-2xl bg-card px-3 py-2.5 shadow-[0_4px_10px_rgb(20_40_100/0.1),0_28px_48px_-14px_rgb(20_40_100/0.4)] ring-1 ring-foreground/[0.07]"
      >
        <span className="mt-px size-6 shrink-0 rounded-full border-2 border-foreground/55" />
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="text-sm leading-6 font-medium">{drag.task.title}</span>
          <span className={cn("text-xs text-muted-foreground", drag.task.dueState === "late" && "font-semibold text-destructive")}>
            {drag.task.dueDate}
          </span>
        </span>
      </motion.div>
    </div>,
    document.body,
  );
}

/** Área de encaixe que aparece nas outras colunas enquanto um card está no ar. */
export function BoardDropZone({ height, active }: { height: number; active: boolean }) {
  return (
    <div
      style={{ height }}
      className={cn(
        "flex animate-content-enter items-center justify-center rounded-2xl border-2 border-dashed text-xs font-medium transition-colors",
        active ? "border-primary bg-accent text-accent-foreground" : "border-border text-muted-foreground",
      )}
    >
      Solte aqui
    </div>
  );
}
