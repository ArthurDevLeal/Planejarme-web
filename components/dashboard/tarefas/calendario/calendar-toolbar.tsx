"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SegmentedSwitch } from "@/components/ui/segmented-switch";
import { cn } from "@/lib/utils";
import { IconChevronLeft, IconChevronRight, IconSearch } from "@tabler/icons-react";
import type { CalendarView } from "./types";
import { getPeriodTitle } from "./utils";

const VIEWS: { value: CalendarView; label: string }[] = [
  { value: "month", label: "Mês" },
  { value: "week", label: "Semana" },
  { value: "list", label: "Lista" },
];

const LEGEND = [
  { label: "Aula (fixa)", dot: "bg-foreground-muted" },
  { label: "Prova / avaliação", dot: "bg-chart-3" },
  { label: "Tarefa", dot: "bg-primary" },
  { label: "Atrasada", dot: "bg-destructive" },
  { label: "Concluída", dot: "bg-affirmative" },
];

interface CalendarToolbarProps {
  view: CalendarView;
  cursor: Date;
  subjects: string[];
  subject: string;
  search: string;
  onViewChange: (view: CalendarView) => void;
  onShift: (direction: 1 | -1) => void;
  onToday: () => void;
  onSubjectChange: (subject: string) => void;
  onSearchChange: (value: string) => void;
}

export function CalendarToolbar(props: CalendarToolbarProps) {
  const { view, cursor, subjects, subject, search } = props;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            onClick={() => props.onShift(-1)}
            aria-label="Período anterior"
            variant="outline"
            size="icon-lg"
            className="size-12"
          >
            <IconChevronLeft className="size-4" />
          </Button>
          <Button type="button" variant="outline" onClick={props.onToday}>
            Hoje
          </Button>
          <Button
            type="button"
            onClick={() => props.onShift(1)}
            aria-label="Próximo período"
            variant="outline"
            size="icon-lg"
            className="size-12"
          >
            <IconChevronRight className="size-4" />
          </Button>
          <h3 className="ml-2 text-base font-semibold" aria-live="polite">{getPeriodTitle(view, cursor)}</h3>
        </div>

        <div className="flex w-full flex-wrap items-center gap-3 lg:w-auto">
          <div className="relative min-w-0 flex-1 lg:w-60">
            <Label htmlFor="calendar-search" className="sr-only">Pesquisar evento</Label>
            <IconSearch className="pointer-events-none absolute left-4 top-1/2 z-10 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input
              id="calendar-search"
              value={search}
              onChange={(e) => props.onSearchChange(e.target.value)}
              placeholder="Pesquisar evento..."
              className="w-full pl-10"
            />
          </div>
          <SegmentedSwitch
            aria-label="Modo de visualização"
            value={view}
            onValueChange={props.onViewChange}
            options={VIEWS}
            className="w-full sm:w-auto"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por disciplina">
          {["Todas as matérias", ...subjects].map((name, i) => {
            const value = i === 0 ? "all" : name;
            const active = subject === value;
            return (
              <Button
                key={value}
                type="button"
                aria-pressed={active}
                variant={active ? "default" : "outline"}
                size="sm"
                onClick={() => props.onSubjectChange(value)}
                className={cn(
                  "px-4",
                  !active && "text-foreground-muted"
                )}
              >
                {name}
              </Button>
            );
          })}
        </div>

        <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-foreground-muted">
          {LEGEND.map((item) => (
            <li key={item.label} className="flex items-center gap-1.5">
              <span className={cn("size-2.5 rounded-full", item.dot)} aria-hidden />
              {item.label}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
