"use client";

import { cn } from "@/lib/utils";
import { IconFileText, IconSchool } from "@tabler/icons-react";
import { useState } from "react";
import type { CalendarEvent } from "./types";
import { eventTone } from "./utils";

export const DRAG_MIME = "application/x-calendar-event";

interface EventPillProps {
  event: CalendarEvent;
  selected?: boolean;
  /** `full` quebra o texto em vez de truncar (usado na lista/agenda). */
  full?: boolean;
  /** Habilita arrastar para mudar data/hora. Aulas são fixas e nunca arrastam. */
  draggable?: boolean;
  onSelect: (id: string) => void;
  onToggleTask: (id: string) => void;
}

export function EventPill({ event, selected, full, draggable = false, onSelect, onToggleTask }: EventPillProps) {
  const [dragging, setDragging] = useState(false);
  const canDrag = draggable && event.kind !== "class";

  return (
    <div
      draggable={canDrag}
      onDragStart={(e) => {
        e.dataTransfer.setData(DRAG_MIME, event.id);
        e.dataTransfer.effectAllowed = "move";
        setDragging(true);
      }}
      onDragEnd={() => setDragging(false)}
      className={cn(
        "flex min-w-0 items-center gap-1.5 rounded-md border px-1.5 py-1 text-xs leading-tight",
        eventTone(event),
        canDrag && "cursor-grab active:cursor-grabbing",
        dragging && "opacity-40",
        selected && "ring-2 ring-ring"
      )}
    >
      {event.kind === "task" ? (
        <label data-slot="calendar-checkbox" className="flex shrink-0 items-center justify-center">
          <input
            type="checkbox"
            checked={event.status === "done"}
            onChange={() => onToggleTask(event.id)}
            onClick={(e) => e.stopPropagation()}
            aria-label={`Marcar "${event.title}" como concluída`}
            className="size-3.5 shrink-0 accent-primary"
          />
        </label>
      ) : event.kind === "class" ? (
        <IconSchool className="size-3.5 shrink-0" aria-hidden />
      ) : (
        <IconFileText className="size-3.5 shrink-0" aria-hidden />
      )}

      <button
        data-slot="button"
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onSelect(event.id);
        }}
        className={cn("min-w-0 flex-1 text-left font-medium focus-visible:outline-2 focus-visible:outline-ring", !full && "truncate")}
      >
        <span className="tabular-nums">{event.time ?? "Sem definição"}</span> {event.title}
      </button>
    </div>
  );
}
