"use client";

import { EventPill } from "./event-pill";
import type { CalendarEvent } from "./types";
import { fromKey } from "./utils";

interface AgendaListProps {
  days: { date: string; events: CalendarEvent[] }[];
  selectedId: string | null;
  emptyMessage?: string;
  onSelectEvent: (id: string) => void;
  onToggleTask: (id: string) => void;
}

export function AgendaList({
  days,
  selectedId,
  emptyMessage = "Nenhum compromisso neste período.",
  onSelectEvent,
  onToggleTask,
}: AgendaListProps) {
  if (days.length === 0) {
    return <p className="py-8 text-center text-sm text-foreground-muted">{emptyMessage}</p>;
  }

  return (
    <div className="flex flex-col gap-5">
      {days.map(({ date, events }) => (
        <section key={date} className="flex flex-col gap-2">
          <h4 className="text-sm font-semibold capitalize">
            {new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long" }).format(
              fromKey(date)
            )}
          </h4>
          <div className="flex flex-col gap-5">
            {events.map((event) => (
              <EventPill
                key={event.id}
                event={event}
                full
                selected={selectedId === event.id}
                onSelect={onSelectEvent}
                onToggleTask={onToggleTask}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}