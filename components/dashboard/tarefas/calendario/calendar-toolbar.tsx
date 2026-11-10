"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SegmentedSwitch } from "@/components/ui/segmented-switch";
import { IconChevronLeft, IconChevronRight, IconSearch } from "@tabler/icons-react";
import type { CalendarView } from "./types";
import { getPeriodTitle, toneAt } from "./utils";

const VIEWS: { value: CalendarView; label: string }[] = [
  { value: "week", label: "Semana" },
  { value: "month", label: "Mês" },
  { value: "list", label: "Lista" },
];

interface CalendarToolbarProps {
  view: CalendarView;
  cursor: Date;
  subjects: string[];
  /** Índice de cor de cada disciplina, na mesma ordem de `subjects`. */
  tones?: number[];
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
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <h2 className="mr-1 text-xl font-bold sm:text-2xl tracking-tight first-letter:uppercase" aria-live="polite">
            {getPeriodTitle(view, cursor)}
          </h2>
          <Button type="button" variant="outline" size="icon" aria-label="Período anterior" onClick={() => props.onShift(-1)} className="rounded-full">
            <IconChevronLeft className="size-4" />
          </Button>
          <Button type="button" variant="outline" size="icon" aria-label="Próximo período" onClick={() => props.onShift(1)} className="rounded-full">
            <IconChevronRight className="size-4" />
          </Button>
          <Button type="button" variant="ghost" onClick={props.onToday} className="h-9 px-3">
            Hoje
          </Button>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <div className="relative min-w-0 flex-1 sm:w-44 sm:flex-none">
            <Label htmlFor="calendar-search" className="sr-only">Pesquisar evento</Label>
            <IconSearch className="pointer-events-none absolute top-1/2 left-3.5 z-10 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input
              id="calendar-search"
              value={search}
              onChange={(e) => props.onSearchChange(e.target.value)}
              placeholder="Pesquisar"
              className="h-9 w-full pl-9"
            />
          </div>
          <SegmentedSwitch aria-label="Modo de visualização" value={view} onValueChange={props.onViewChange} options={VIEWS} className="min-h-9 w-full sm:w-auto [&_button]:min-h-8" />
        </div>
      </div>

      <div className="-mx-1 flex max-w-full min-w-0 gap-1.5 overflow-x-auto px-1 scrollbar-none sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0" role="group" aria-label="Filtrar por disciplina">
          <Button type="button" size="sm" aria-pressed={subject === "all"} variant={subject === "all" ? "default" : "ghost"} onClick={() => props.onSubjectChange("all")} className="h-9 shrink-0 px-3">
            Todas
          </Button>
          {subjects.map((name, index) => {
            const active = subject === name;
            return (
              <Button key={name} type="button" size="sm" aria-pressed={active} variant={active ? "secondary" : "ghost"} onClick={() => props.onSubjectChange(active ? "all" : name)} className="h-9 shrink-0 gap-1.5 px-3">
                <span className="size-2.5 rounded-full" style={{ backgroundColor: toneAt(props.tones?.[index] ?? index).ink }} aria-hidden />
                {name}
              </Button>
            );
          })}
        </div>
    </div>
  );
}
