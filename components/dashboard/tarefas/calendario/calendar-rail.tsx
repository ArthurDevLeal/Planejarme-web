"use client";

import { Dashboard } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import { useState } from "react";
import { AgendaList } from "./agenda-list";
import { KindIcon } from "./event-pill";
import { useCalendar } from "./root";
import { WEEK_ORDER, formatLongDate, fromKey, getMonthGrid, getPeriodTitle, toKey, toneAt } from "./utils";

function MiniMonth() {
  const { cursor, today, selectedDay, eventsByDay, goToDay } = useCalendar();
  const [offset, setOffset] = useState(0);
  const month = new Date(cursor.getFullYear(), cursor.getMonth() + offset, 1);
  const todayKey = toKey(today);

  return (
    <Dashboard.Card>
      <Dashboard.Card.Content className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold">{getPeriodTitle("month", month)}</h3>
          <div className="flex gap-1">
            <Button type="button" variant="ghost" size="icon-sm" aria-label="Mês anterior" onClick={() => setOffset((value) => value - 1)}>
              <IconChevronLeft className="size-4" />
            </Button>
            <Button type="button" variant="ghost" size="icon-sm" aria-label="Próximo mês" onClick={() => setOffset((value) => value + 1)}>
              <IconChevronRight className="size-4" />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-7 text-center">
          {WEEK_ORDER.map((day) => (
            <span key={day} className="pb-1 text-xs text-muted-foreground">
              {day.charAt(0)}
            </span>
          ))}
          {getMonthGrid(month).map((day) => {
            const key = toKey(day);
            const busy = eventsByDay.has(key);
            return (
              <button
                key={key}
                type="button"
                aria-label={formatLongDate(key, null).split(" · ")[0]}
                aria-pressed={selectedDay === key}
                onClick={() => {
                  setOffset(0);
                  goToDay(key);
                }}
                className={cn(
                  "relative mx-auto grid size-9 place-items-center rounded-full text-xs font-medium tabular-nums transition-colors hover:bg-muted",
                  day.getMonth() !== month.getMonth() && "text-muted-foreground/60",
                  selectedDay === key && "bg-accent text-accent-foreground",
                  key === todayKey && "bg-primary font-bold text-primary-foreground hover:bg-primary",
                )}
              >
                {day.getDate()}
                {busy && key !== todayKey && <span aria-hidden="true" className="absolute bottom-1 size-1 rounded-full bg-primary" />}
              </button>
            );
          })}
        </div>
      </Dashboard.Card.Content>
    </Dashboard.Card>
  );
}

function Upcoming() {
  const { upcoming, setSelectedId } = useCalendar();

  return (
    <Dashboard.Card>
      <Dashboard.Card.Header>
        <Dashboard.Card.Title className="text-sm">Próximas entregas</Dashboard.Card.Title>
      </Dashboard.Card.Header>
      <Dashboard.Card.Content className="flex flex-col gap-2">
        {upcoming.length === 0 && <p className="text-sm text-muted-foreground">Nada para as próximas duas semanas.</p>}
        {upcoming.map((event) => {
          const tone = toneAt(event.tone);
          return (
            <button
              key={event.id}
              type="button"
              onClick={() => setSelectedId(event.id)}
              style={{ backgroundColor: tone.bg, color: tone.ink }}
              className="flex min-w-0 items-center gap-2.5 rounded-[14px] p-2.5 text-left transition-[filter] hover:brightness-[0.97]"
            >
              <KindIcon event={event} className="size-4 shrink-0" />
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold">{event.title}</span>
                <span className="block truncate text-xs tabular-nums opacity-85">
                  {new Intl.DateTimeFormat("pt-BR", { weekday: "short", day: "numeric", month: "short" }).format(fromKey(event.date))}
                  {event.time ? ` · ${event.time}` : ""}
                </span>
              </span>
            </button>
          );
        })}
      </Dashboard.Card.Content>
    </Dashboard.Card>
  );
}

function DayAgenda() {
  const { today, selectedDay, selectedId, eventsByDay, setSelectedId, toggleTask } = useCalendar();
  const events = eventsByDay.get(selectedDay) ?? [];
  const isToday = selectedDay === toKey(today);

  return (
    <Dashboard.Card>
      <Dashboard.Card.Header>
        <Dashboard.Card.Title className="text-sm first-letter:uppercase">
          {isToday ? "Hoje" : formatLongDate(selectedDay, null).split(" · ")[0]}
        </Dashboard.Card.Title>
      </Dashboard.Card.Header>
      <Dashboard.Card.Content>
        {events.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nada marcado para este dia.</p>
        ) : (
          <AgendaList days={[{ date: selectedDay, events }]} hideDate selectedId={selectedId} onSelectEvent={setSelectedId} onToggleTask={toggleTask} />
        )}
      </Dashboard.Card.Content>
    </Dashboard.Card>
  );
}

export function CalendarRail() {
  const { view } = useCalendar();

  return (
    <aside aria-label="Resumo do calendário" className="flex w-full shrink-0 flex-col gap-5 @5xl/cal:w-80">
      {view !== "month" && <MiniMonth />}
      <DayAgenda />
      <Upcoming />
    </aside>
  );
}
