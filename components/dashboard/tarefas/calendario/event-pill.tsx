"use client";

import { cn } from "@/lib/utils";
import { IconChecklist, IconFileText, IconSchool } from "@tabler/icons-react";
import { useState } from "react";
import type { CalendarEvent } from "./types";
import { eventColors } from "./utils";

export const DRAG_MIME = "application/x-calendar-event";

export function KindIcon({ event, className }: { event: CalendarEvent; className?: string }) {
  const Icon = event.kind === "class" ? IconSchool : event.kind === "evaluation" ? IconFileText : IconChecklist;
  return <Icon className={className} aria-hidden />;
}

export function TaskCheckbox({ event, onToggle }: { event: CalendarEvent; onToggle: (id: string) => void }) {
  return (
    <label data-slot="calendar-checkbox" className="relative z-10 flex shrink-0 items-center justify-center">
      <input
        type="checkbox"
        checked={event.status === "done"}
        onChange={() => onToggle(event.id)}
        onClick={(e) => e.stopPropagation()}
        aria-label={`Marcar "${event.title}" como concluída`}
        className="size-3.5 shrink-0 accent-primary"
      />
    </label>
  );
}

interface EventPillProps {
  event: CalendarEvent;
  selected?: boolean;
  /** `full` vira uma linha com mais respiro (lista e agenda do dia). */
  full?: boolean;
  /** Habilita arrastar para mudar a data. Aulas são fixas e nunca arrastam. */
  draggable?: boolean;
  onSelect: (id: string) => void;
  onToggleTask: (id: string) => void;
}

export function EventPill({ event, selected, full, draggable = false, onSelect, onToggleTask }: EventPillProps) {
  const [dragging, setDragging] = useState(false);
  const canDrag = draggable && event.kind !== "class";
  const label = event.time ?? "Sem horário";

  return (
    <div
      draggable={canDrag}
      onDragStart={(e) => {
        e.dataTransfer.setData(DRAG_MIME, event.id);
        e.dataTransfer.effectAllowed = "move";
        setDragging(true);
      }}
      onDragEnd={() => setDragging(false)}
      style={eventColors(event)}
      className={cn(
        "flex min-w-0 items-center gap-1.5 leading-tight transition-[filter] hover:brightness-[0.97]",
        full ? "rounded-[14px] px-3 py-2.5 text-sm" : "rounded-lg px-1.5 py-1 text-xs",
        canDrag && "cursor-grab active:cursor-grabbing",
        dragging && "opacity-40",
        selected && "ring-2 ring-ring ring-offset-1",
      )}
    >
      {event.kind === "task" ? (
        <TaskCheckbox event={event} onToggle={onToggleTask} />
      ) : (
        <KindIcon event={event} className="size-3.5 shrink-0" />
      )}

      <button
        data-slot="button"
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onSelect(event.id);
        }}
        className={cn(
          "min-w-0 flex-1 text-left font-medium focus-visible:outline-2 focus-visible:outline-ring",
          !full && "truncate",
          event.status === "done" && "line-through opacity-70",
        )}
      >
        {full && <span className="tabular-nums opacity-85">{label} </span>}
        {event.title}
        {event.status === "late" && <span className="font-semibold"> · Atrasada</span>}
      </button>
    </div>
  );
}
