"use client";

import { cn } from "@/lib/utils";
import { useState } from "react";
import { CalendarCellMenu } from "./calendar-cell-menu";
import { DRAG_MIME, EventPill } from "./event-pill";
import type { CalendarEvent, EventKind } from "./types";
import { WEEKDAYS_SHORT, getWeekDays, toKey } from "./utils";

const HOURS = Array.from({ length: 17 }, (_, i) => i + 7); // 07:00 – 23:00

interface WeekGridProps {
  cursor: Date;
  today: Date;
  eventsByDay: Map<string, CalendarEvent[]>;
  selectedId: string | null;
  onSelectEvent: (id: string) => void;
  onToggleTask: (id: string) => void;
  onCreate: (kind: EventKind, date: string, time: string) => void;
  onMoveEvent: (id: string, date: string, hour: number) => void;
}

export function WeekGrid({
  cursor,
  today,
  eventsByDay,
  selectedId,
  onSelectEvent,
  onToggleTask,
  onCreate,
  onMoveEvent,
}: WeekGridProps) {
  const days = getWeekDays(cursor);
  const todayKey = toKey(today);
  const [dragOver, setDragOver] = useState<string | null>(null);

  return (
    <div tabIndex={0} role="region" aria-label="Calendário semanal com rolagem horizontal" className="min-w-0 max-w-full overflow-x-auto overscroll-x-contain rounded-2xl border border-border bg-surface">
      <div className="grid min-w-[760px] grid-cols-[3.5rem_repeat(7,minmax(0,1fr))]">
        <div className="border-b border-border bg-surface-muted" />
        {days.map((day) => {
          const isToday = toKey(day) === todayKey;
          return (
            <div
              key={toKey(day)}
              className="flex items-center gap-1.5 border-b border-l border-border bg-surface-muted px-2 py-2 text-xs font-semibold text-foreground-muted"
            >
              {WEEKDAYS_SHORT[day.getDay()]}
              <span
                className={cn(
                  "grid size-6 place-items-center rounded-full",
                  isToday ? "bg-primary text-primary-foreground" : "text-foreground"
                )}
              >
                {day.getDate()}
              </span>
            </div>
          );
        })}

        {HOURS.map((hour) => (
          <div key={hour} className="contents">
            <div className="border-b border-border px-2 py-2 text-xs tabular-nums text-foreground-muted">
              {String(hour).padStart(2, "0")}:00
            </div>
            {days.map((day) => {
              const key = toKey(day);
              const cellId = `${key}-${hour}`;
              const time = `${String(hour).padStart(2, "0")}:00`;
              const events = (eventsByDay.get(key) ?? []).filter((e) => e.time !== null && Number(e.time.slice(0, 2)) === hour);
              return (
                <CalendarCellMenu
                  key={cellId}
                  date={key}
                  time={time}
                  onCreate={onCreate}
                  onDragOver={(e) => {
                    if (!e.dataTransfer.types.includes(DRAG_MIME)) return;
                    e.preventDefault();
                    e.dataTransfer.dropEffect = "move";
                    setDragOver(cellId);
                  }}
                  onDragLeave={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragOver(null);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOver(null);
                    const id = e.dataTransfer.getData(DRAG_MIME);
                    if (id) onMoveEvent(id, key, hour);
                  }}
                  className={cn(
                    "flex min-h-12 min-w-0 flex-col gap-1 border-b border-l border-border p-1",
                    dragOver === cellId && "bg-primary/15 ring-2 ring-inset ring-primary"
                  )}
                >
                  {events.map((event) => (
                    <EventPill
                      key={event.id}
                      event={event}
                      draggable
                      selected={selectedId === event.id}
                      onSelect={onSelectEvent}
                      onToggleTask={onToggleTask}
                    />
                  ))}
                </CalendarCellMenu>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
