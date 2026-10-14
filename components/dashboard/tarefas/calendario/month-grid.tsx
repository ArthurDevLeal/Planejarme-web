"use client";

import { cn } from "@/lib/utils";
import { useState } from "react";
import { CalendarCellMenu } from "./calendar-cell-menu";
import { DRAG_MIME, EventPill } from "./event-pill";
import type { CalendarEvent, EventKind } from "./types";
import { WEEKDAYS_SHORT, dotTone, getMonthGrid, toKey } from "./utils";

const MAX_VISIBLE = 3;
const DEFAULT_TIME = "08:00";

interface MonthGridProps {
  cursor: Date;
  today: Date;
  eventsByDay: Map<string, CalendarEvent[]>;
  selectedId: string | null;
  selectedDay: string;
  onSelectEvent: (id: string) => void;
  onSelectDay: (key: string) => void;
  onToggleTask: (id: string) => void;
  onCreate: (kind: EventKind, date: string, time: string) => void;
  onMoveEvent: (id: string, date: string) => void;
}

export function MonthGrid({
  cursor,
  today,
  eventsByDay,
  selectedId,
  selectedDay,
  onSelectEvent,
  onSelectDay,
  onToggleTask,
  onCreate,
  onMoveEvent,
}: MonthGridProps) {
  const days = getMonthGrid(cursor);
  const todayKey = toKey(today);
  const [dragOver, setDragOver] = useState<string | null>(null);

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="grid grid-cols-7 border-b border-border bg-surface-muted">
        {WEEKDAYS_SHORT.map((d) => (
          <div key={d} className="px-2 py-2 text-xs font-semibold text-foreground-muted md:px-3">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7">
        {days.map((day) => {
          const key = toKey(day);
          const events = eventsByDay.get(key) ?? [];
          const outside = day.getMonth() !== cursor.getMonth();
          const isToday = key === todayKey;
          const hidden = Math.max(0, events.length - MAX_VISIBLE);

          return (
            <CalendarCellMenu
              key={key}
              date={key}
              time={DEFAULT_TIME}
              onCreate={onCreate}
              onClick={() => onSelectDay(key)}
              onDragOver={(e) => {
                if (!e.dataTransfer.types.includes(DRAG_MIME)) return;
                e.preventDefault();
                e.dataTransfer.dropEffect = "move";
                setDragOver(key);
              }}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragOver(null);
              }}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(null);
                const id = e.dataTransfer.getData(DRAG_MIME);
                if (id) onMoveEvent(id, key);
              }}
              className={cn(
                "block min-h-16 min-w-0 cursor-pointer border-b border-r border-border p-1 @3xl/card:min-h-28 @3xl/card:p-2",
                "[&:nth-child(7n)]:border-r-0",
                outside && "bg-surface-muted/40 opacity-60",
                selectedDay === key && "bg-primary/15 ring-2 ring-inset ring-primary",
                dragOver === key && "bg-primary/15 ring-2 ring-inset ring-primary"
              )}
            >
              <span
                className={cn(
                  "mb-1 inline-grid size-6 place-items-center rounded-full text-xs font-semibold",
                  selectedDay === key || isToday ? "bg-primary text-primary-foreground" : "text-foreground"
                )}
                aria-label={isToday ? `Hoje, dia ${day.getDate()}` : undefined}
              >
                {day.getDate()}
              </span>

              {/* Desktop/tablet: pills */}
              <div className="hidden flex-col gap-1 @3xl/card:flex">
                {events.slice(0, MAX_VISIBLE).map((event) => (
                  <EventPill
                    key={event.id}
                    event={event}
                    draggable
                    selected={selectedId === event.id}
                    onSelect={onSelectEvent}
                    onToggleTask={onToggleTask}
                  />
                ))}
                {hidden > 0 && (
                  <span className="px-1 text-xs font-medium text-foreground-muted">
                    +{hidden} {hidden === 1 ? "evento" : "eventos"}
                  </span>
                )}
              </div>

              {/* Mobile: pontos coloridos */}
              <div className="flex flex-wrap gap-0.5 @3xl/card:hidden" aria-hidden>
                {events.slice(0, 6).map((event) => (
                  <span key={event.id} className={cn("size-1.5 rounded-full", dotTone(event))} />
                ))}
              </div>
            </CalendarCellMenu>
          );
        })}
      </div>
    </div>
  );
}
