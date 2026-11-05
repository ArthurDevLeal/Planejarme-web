"use client";

import { SmoothBox } from "@/components/ui/smooth-box";
import { cn } from "@/lib/utils";
import { IconPlus } from "@tabler/icons-react";
import { useState } from "react";
import { CalendarCellMenu } from "./calendar-cell-menu";
import { DRAG_MIME, EventPill } from "./event-pill";
import type { CalendarEvent, EventKind } from "./types";
import { WEEK_ORDER, eventColors, getMonthGrid, toKey, toneAt } from "./utils";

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
    <SmoothBox
      radius={22}
      border={1}
      borderTop="var(--border)"
      borderBottom="var(--border)"
      fill="var(--surface)"
      innerClassName="overflow-hidden"
    >
      <div className="grid grid-cols-7 border-b border-border bg-surface-muted">
        {WEEK_ORDER.map((d) => (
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
                "group/day relative block min-h-16 min-w-0 cursor-pointer border-b border-r border-border p-1 transition-colors hover:bg-muted/50 @2xl/card:min-h-28 @2xl/card:p-2",
                "[&:nth-child(7n)]:border-r-0",
                outside && "bg-surface-muted/40 opacity-60",
                selectedDay === key && "bg-accent/60",
                dragOver === key && "bg-primary/15 ring-2 ring-inset ring-primary"
              )}
            >
              <span
                className={cn(
                  "mb-1 inline-grid size-6 place-items-center rounded-full text-xs font-semibold",
                  isToday ? "bg-primary text-primary-foreground" : "text-foreground"
                )}
                aria-label={isToday ? `Hoje, dia ${day.getDate()}` : undefined}
              >
                {day.getDate()}
              </span>

              <button
                type="button"
                tabIndex={-1}
                aria-label={`Novo evento no dia ${day.getDate()}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onCreate("task", key, DEFAULT_TIME);
                }}
                className="absolute top-1.5 right-1.5 hidden size-6 place-items-center rounded-full text-primary opacity-0 transition-opacity group-hover/day:opacity-100 hover:bg-accent @2xl/card:grid"
              >
                <IconPlus className="size-3.5" />
              </button>

              {/* Desktop/tablet: pills */}
              <div className="hidden flex-col gap-1 @2xl/card:flex">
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
              <div className="flex flex-wrap gap-0.5 @2xl/card:hidden" aria-hidden>
                {events.slice(0, 6).map((event) => (
                  <span key={event.id} className="size-1.5 rounded-full" style={{ backgroundColor: event.kind === "evaluation" ? eventColors(event).backgroundColor : toneAt(event.tone).ink }} />
                ))}
              </div>
            </CalendarCellMenu>
          );
        })}
      </div>
    </SmoothBox>
  );
}
