"use client";

import { cn } from "@/lib/utils";
import { IconPlus } from "@tabler/icons-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { CalendarCellMenu } from "./calendar-cell-menu";
import { EventBlock, HOUR_HEIGHT } from "./event-block";
import { DRAG_MIME, EventPill } from "./event-pill";
import type { CalendarEvent, EventKind } from "./types";
import { FIRST_HOUR, LAST_HOUR, WEEKDAYS_SHORT, formatLongDate, getWeekDays, layoutDayEvents, toKey } from "./utils";

const HOURS = Array.from({ length: LAST_HOUR - FIRST_HOUR + 1 }, (_, i) => i + FIRST_HOUR);
const MAX_UNTIMED = 2;
const COLUMNS = "grid grid-cols-[3rem_minmax(0,1fr)] @2xl/card:grid-cols-[3.25rem_repeat(7,minmax(0,1fr))]";

/** Minutos desde 00:00; null até montar, para o servidor e o cliente renderizarem igual. */
function useNowMinutes() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => {
      const date = new Date();
      setNow(date.getHours() * 60 + date.getMinutes());
    };
    tick();
    const timer = setInterval(tick, 60_000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

interface WeekGridProps {
  cursor: Date;
  today: Date;
  eventsByDay: Map<string, CalendarEvent[]>;
  selectedId: string | null;
  selectedDay: string;
  /** -1, 0 ou 1: de que lado a semana entra. */
  direction: number;
  onSelectEvent: (id: string) => void;
  onSelectDay: (key: string) => void;
  onToggleTask: (id: string) => void;
  onCreate: (kind: EventKind, date: string, time: string) => void;
  onMoveEvent: (id: string, date: string, hour: number) => void;
}

export function WeekGrid({
  cursor,
  today,
  eventsByDay,
  selectedId,
  selectedDay,
  direction,
  onSelectEvent,
  onSelectDay,
  onToggleTask,
  onCreate,
  onMoveEvent,
}: WeekGridProps) {
  const days = getWeekDays(cursor);
  const keys = days.map(toKey);
  const todayKey = toKey(today);
  const now = useNowMinutes();
  const scroller = useRef<HTMLDivElement>(null);
  const [dragOver, setDragOver] = useState<{ key: string; hour: number } | null>(null);
  const hasUntimed = keys.some((key) => eventsByDay.get(key)?.some((event) => event.time === null));

  // Abre a grade no primeiro compromisso da semana, em vez de sempre às 06:00.
  useEffect(() => {
    const times = keys.flatMap((key) => (eventsByDay.get(key) ?? []).flatMap((event) => (event.time ? [Number(event.time.slice(0, 2))] : [])));
    const first = times.length ? Math.min(...times) : 8;
    scroller.current?.scrollTo({ top: Math.max(0, first - FIRST_HOUR - 0.5) * HOUR_HEIGHT });
    // Só ao trocar de semana: não deve pular enquanto o aluno edita eventos.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keys[0]]);

  function hourAt(e: React.DragEvent<HTMLDivElement>) {
    const offset = e.clientY - e.currentTarget.getBoundingClientRect().top;
    return Math.min(LAST_HOUR, Math.max(FIRST_HOUR, FIRST_HOUR + Math.floor(offset / HOUR_HEIGHT)));
  }

  return (
    <div ref={scroller} className="h-[68dvh] min-h-120 min-w-0 overflow-y-auto overscroll-contain scrollbar-none">
      <div className="sticky top-0 z-30 flex flex-col gap-2 bg-card pb-2">
        <div className="grid grid-cols-7 gap-1 @2xl/card:ml-13">
          {days.map((day, index) => {
            const key = keys[index];
            const isToday = key === todayKey;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={selectedDay === key}
                aria-label={formatLongDate(key, null).split(" · ")[0]}
                onClick={() => onSelectDay(key)}
                className={cn(
                  "flex min-h-12 flex-col items-center justify-center rounded-[14px] text-xs font-medium transition-colors @lg/card:flex-row @lg/card:gap-1.5",
                  isToday
                    ? "bg-primary font-semibold text-primary-foreground"
                    : selectedDay === key
                      ? "bg-accent text-accent-foreground"
                      : "bg-muted text-muted-foreground hover:text-foreground",
                )}
              >
                {WEEKDAYS_SHORT[day.getDay()]}
                <span className={cn("text-sm font-bold tabular-nums", !isToday && "text-foreground")}>{day.getDate()}</span>
              </button>
            );
          })}
        </div>

        {hasUntimed && (
          <div className={COLUMNS}>
            <span className="self-center pr-1 text-xs leading-tight text-muted-foreground">Sem hora</span>
            {keys.map((key) => {
              const untimed = (eventsByDay.get(key) ?? []).filter((event) => event.time === null);
              return (
                <div key={key} className={cn("min-w-0 flex-col gap-0.5 px-0.5", key === selectedDay ? "flex" : "hidden @2xl/card:flex")}>
                  {untimed.slice(0, MAX_UNTIMED).map((event) => (
                    <EventPill key={event.id} event={event} selected={selectedId === event.id} onSelect={onSelectEvent} onToggleTask={onToggleTask} />
                  ))}
                  {untimed.length > MAX_UNTIMED && (
                    <button type="button" onClick={() => onSelectDay(key)} className="px-1 text-left text-xs font-medium text-muted-foreground hover:text-foreground">
                      +{untimed.length - MAX_UNTIMED}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <motion.div
        key={keys[0]}
        initial={direction ? { opacity: 0, x: direction * 24 } : false}
        animate={{ opacity: 1, x: 0 }}
        className={COLUMNS}
      >
        <div aria-hidden="true">
          {HOURS.map((hour) => (
            <div key={hour} style={{ height: HOUR_HEIGHT }} className="-translate-y-2 text-xs text-muted-foreground tabular-nums">
              {hour > FIRST_HOUR && `${String(hour).padStart(2, "0")}:00`}
            </div>
          ))}
        </div>

        {keys.map((key) => (
          <div
            key={key}
            onDragOver={(e) => {
              if (!e.dataTransfer.types.includes(DRAG_MIME)) return;
              e.preventDefault();
              e.dataTransfer.dropEffect = "move";
              setDragOver({ key, hour: hourAt(e) });
            }}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragOver(null);
            }}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(null);
              const id = e.dataTransfer.getData(DRAG_MIME);
              if (id) onMoveEvent(id, key, hourAt(e));
            }}
            className={cn(
              "relative min-w-0 border-l border-foreground/[0.06]",
              key === selectedDay ? "block" : "hidden @2xl/card:block",
              key === todayKey && "bg-primary/[0.03]",
            )}
          >
            {HOURS.map((hour) => {
              const time = `${String(hour).padStart(2, "0")}:00`;
              return (
                <CalendarCellMenu
                  key={hour}
                  date={key}
                  time={time}
                  onCreate={onCreate}
                  tabIndex={-1}
                  style={{ height: HOUR_HEIGHT }}
                  className="relative block border-t border-foreground/[0.06]"
                >
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label={`Novo evento: ${formatLongDate(key, time)}`}
                    onClick={() => onCreate("task", key, time)}
                    className="absolute inset-1 grid place-items-center rounded-xl border border-dashed border-primary/40 text-primary opacity-0 transition-opacity hover:opacity-100"
                  >
                    <IconPlus className="size-4" />
                  </button>
                </CalendarCellMenu>
              );
            })}

            {dragOver?.key === key && (
              <div
                style={{ top: (dragOver.hour - FIRST_HOUR) * HOUR_HEIGHT, height: HOUR_HEIGHT }}
                className="pointer-events-none absolute inset-x-0.5 rounded-xl bg-primary/10 ring-2 ring-primary ring-inset"
              />
            )}

            {layoutDayEvents(eventsByDay.get(key) ?? []).map((placed) => (
              <EventBlock
                key={placed.event.id}
                placed={placed}
                selected={selectedId === placed.event.id}
                onSelect={onSelectEvent}
                onToggleTask={onToggleTask}
              />
            ))}

            {key === todayKey && now !== null && now >= FIRST_HOUR * 60 && (
              <div
                aria-hidden="true"
                style={{ top: ((now - FIRST_HOUR * 60) / 60) * HOUR_HEIGHT }}
                className="pointer-events-none absolute inset-x-0 z-20 h-0.5 bg-primary before:absolute before:-top-0.75 before:-left-1 before:size-2 before:rounded-full before:bg-primary"
              />
            )}
          </div>
        ))}
      </motion.div>
    </div>
  );
}
