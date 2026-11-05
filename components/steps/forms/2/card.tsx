"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SmoothBox } from "@/components/ui/smooth-box";
import { cn } from "@/lib/utils";
import { IconTrash } from "@tabler/icons-react";
import type { DayTime, Discipline } from "./types";
import { weekDays } from "./types";

interface DisciplineCardProps {
  discipline: Discipline;
  onRemove: (id: string) => void;
  onToggleDay: (id: string, day: number) => void;
  onChangeTime: (id: string, day: number, time: DayTime) => void;
}

export function DisciplineCard({ discipline, onRemove, onToggleDay, onChangeTime }: DisciplineCardProps) {
  return (
    <SmoothBox radius={18} border={0} borderTop="transparent" borderBottom="transparent" fill="var(--muted)">
      <article className="flex flex-col gap-3 p-3">
        <div className="flex items-center justify-between gap-3 pl-1">
          <div className="min-w-0">
            <h3 className="truncate text-base font-bold">{discipline.name}</h3>
            <p className="text-xs text-muted-foreground">{discipline.hours}</p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={`Remover ${discipline.name}`}
            onClick={() => onRemove(discipline.id)}
            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
          >
            <IconTrash className="size-4" />
          </Button>
        </div>

        <div className="grid grid-cols-7 gap-1" role="group" aria-label={`Dias da semana de ${discipline.name}`}>
          {weekDays.map((day, index) => {
            const selected = discipline.days.includes(index);

            return (
              <button
                key={day}
                type="button"
                aria-pressed={selected}
                onClick={() => onToggleDay(discipline.id, index)}
                className={cn(
                  "h-11 rounded-xl text-xs font-semibold transition-[background-color,color,scale] active:scale-95",
                  selected
                    ? "bg-primary text-primary-foreground"
                    : "bg-card text-muted-foreground hover:text-foreground",
                )}
              >
                {day}
              </button>
            );
          })}
        </div>

        {discipline.days.length > 0 && (
          <div className="flex flex-col gap-1.5">
            <p className="pl-1 text-xs text-muted-foreground">Horários, se já souber</p>
            {[...discipline.days].sort((a, b) => a - b).map((day) => (
              <div key={day} className="flex items-center gap-2">
                <span className="w-9 pl-1 text-xs font-semibold">{weekDays[day]}</span>
                <Input
                  type="time"
                  aria-label={`Início da aula de ${weekDays[day]} de ${discipline.name}`}
                  value={discipline.times?.[day]?.startTime ?? ""}
                  onChange={(event) => onChangeTime(discipline.id, day, { startTime: event.target.value })}
                  className="min-w-0 flex-1"
                />
                <span className="text-xs text-muted-foreground">até</span>
                <Input
                  type="time"
                  aria-label={`Fim da aula de ${weekDays[day]} de ${discipline.name}`}
                  value={discipline.times?.[day]?.endTime ?? ""}
                  onChange={(event) => onChangeTime(discipline.id, day, { endTime: event.target.value })}
                  className="min-w-0 flex-1"
                />
              </div>
            ))}
          </div>
        )}
      </article>
    </SmoothBox>
  );
}
