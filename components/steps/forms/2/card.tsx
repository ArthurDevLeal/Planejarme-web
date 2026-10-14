"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { IconTrash } from "@tabler/icons-react";
import type { Discipline } from "./types";
import { weekDays } from "./types";

const DAY_LABELS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

interface DisciplineCardProps {
  discipline: Discipline;
  onRemove: (id: string) => void;
  onToggleDay: (id: string, day: number) => void;
}

export function DisciplineCard({ discipline, onRemove, onToggleDay }: DisciplineCardProps) {
  const scheduleSummary = (discipline.schedules ?? [])
    .filter((s) => s.startTime)
    .sort((a, b) => (a.dayOfWeek === 0 ? 7 : a.dayOfWeek) - (b.dayOfWeek === 0 ? 7 : b.dayOfWeek))
    .map((s) => `${DAY_LABELS[s.dayOfWeek]} ${s.startTime}${s.endTime ? `–${s.endTime}` : ""}`)
    .join(" • ");

  return (
    <article className="flex min-h-32 flex-col justify-between rounded-xl bg-card px-5 py-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-xl font-bold leading-tight [overflow-wrap:anywhere]">{discipline.name}</h2>
          <p className="mt-1.5 text-xs text-muted-foreground">Carga horária: {discipline.hours}</p>
          {scheduleSummary && (
            <p className="mt-1 text-xs font-semibold text-primary">
              {scheduleSummary}
            </p>
          )}
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label={`Remover ${discipline.name}`}
          onClick={() => onRemove(discipline.id)}
          className="shrink-0 text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          <IconTrash className="size-3.5" />
        </Button>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5" aria-label={`Dias da semana de ${discipline.name}`}>
        {weekDays.map((day, index) => {
          const selected = discipline.days.includes(index);

          return (
            <button
              key={`${discipline.id}-${index}`}
              type="button"
              aria-label={`${day}, ${selected ? "selecionado" : "não selecionado"}`}
              aria-pressed={selected}
              onClick={() => onToggleDay(discipline.id, index)}
              className={cn(
                "flex size-11 items-center justify-center rounded-md text-sm font-bold transition-colors",
                selected
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted-foreground/20 text-muted-foreground hover:bg-muted-foreground/30",
              )}
            >
              {day}
            </button>
          );
        })}
      </div>
    </article>
  );
}
