"use client";

import { Button } from "@/components/ui/button";
import { SmoothBox } from "@/components/ui/smooth-box";
import { cn } from "@/lib/utils";
import { IconTrash } from "@tabler/icons-react";
import type { Discipline } from "./types";
import { weekDays } from "./types";

interface DisciplineCardProps {
  discipline: Discipline;
  onRemove: (id: string) => void;
  onToggleDay: (id: string, day: number) => void;
}

export function DisciplineCard({ discipline, onRemove, onToggleDay }: DisciplineCardProps) {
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
      </article>
    </SmoothBox>
  );
}
