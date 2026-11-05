"use client";

import { cn } from "@/lib/utils";
import { useState } from "react";
import { DRAG_MIME, KindIcon, TaskCheckbox } from "./event-pill";
import type { PlacedEvent } from "./utils";
import { FIRST_HOUR, eventColors } from "./utils";

export const HOUR_HEIGHT = 64;
const CASCADE = 18;

interface EventBlockProps {
  placed: PlacedEvent;
  selected: boolean;
  onSelect: (id: string) => void;
  onToggleTask: (id: string) => void;
}

/** Card da grade semanal: a altura mostra a duração e a posição mostra o horário. */
export function EventBlock({ placed, selected, onSelect, onToggleTask }: EventBlockProps) {
  const { event, start, end, lane } = placed;
  const [dragging, setDragging] = useState(false);
  const canDrag = event.kind !== "class";
  const height = ((end - start) / 60) * HOUR_HEIGHT - 3;
  const range = event.endTime ? `${event.time}–${event.endTime}` : event.time;
  const done = event.status === "done";

  return (
    <div
      draggable={canDrag}
      onDragStart={(e) => {
        e.dataTransfer.setData(DRAG_MIME, event.id);
        e.dataTransfer.effectAllowed = "move";
        setDragging(true);
      }}
      onDragEnd={() => setDragging(false)}
      style={{
        ...eventColors(event),
        top: ((start - FIRST_HOUR * 60) / 60) * HOUR_HEIGHT + 1,
        height,
        // Em coluna estreita, dividir a largura deixa o texto ilegível: os cards se sobrepõem em cascata.
        left: `calc(${lane * CASCADE}% + 2px)`,
        width: `calc(${100 - lane * CASCADE}% - 4px)`,
        zIndex: 10 + lane,
      }}
      className={cn(
        "absolute flex flex-col gap-0.5 overflow-hidden rounded-[14px] px-1.5 py-1.5 text-left shadow-[0_1px_3px_rgb(20_40_100/0.14)] transition-[box-shadow,opacity] hover:!z-20 hover:shadow-[0_6px_14px_-6px_rgb(20_40_100/0.3)]",
        canDrag && "cursor-grab active:cursor-grabbing",
        dragging && "opacity-40",
        selected && "ring-2 ring-ring ring-offset-1",
      )}
    >
      <button
        type="button"
        onClick={() => onSelect(event.id)}
        aria-label={`${event.title}, ${range}, ${event.subject}`}
        className="absolute inset-0 rounded-[14px]"
      />

      <span className={cn("flex min-w-0 items-start gap-1", done && "opacity-70")}>
        {event.kind === "task" ? (
          <TaskCheckbox event={event} onToggle={onToggleTask} />
        ) : event.kind === "evaluation" ? (
          <KindIcon event={event} className="mt-px size-3.5 shrink-0" />
        ) : null}
        <span lang="pt-BR" className={cn("line-clamp-2 min-w-0 text-xs leading-tight font-semibold wrap-break-word hyphens-auto", done && "line-through")}>
          {event.title}
        </span>
      </span>
      <span className="truncate text-xs tabular-nums opacity-85">{range}</span>
      {height > 84 && event.kind !== "class" && <span className="truncate text-xs opacity-85">{event.subject}</span>}
      {height > 84 && event.kind === "class" && event.room && <span className="truncate text-xs opacity-85">{event.room}</span>}
      {event.status === "late" && <span className="truncate text-xs font-semibold">Atrasada</span>}
    </div>
  );
}
