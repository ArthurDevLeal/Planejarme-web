"use client";

import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from "@/components/ui/context-menu";
import { IconCalendarEvent, IconChecklist, IconSchool } from "@tabler/icons-react";
import type { ComponentProps } from "react";
import type { EventKind } from "./types";
import { formatLongDate } from "./utils";

const OPTIONS: { kind: EventKind; label: string; Icon: typeof IconChecklist }[] = [
  { kind: "task", label: "Nova tarefa", Icon: IconChecklist },
  { kind: "evaluation", label: "Nova prova / avaliação", Icon: IconCalendarEvent },
  { kind: "class", label: "Nova aula", Icon: IconSchool },
];

type CellMenuProps = Omit<ComponentProps<typeof ContextMenuTrigger>, "onCreate"> & {
  /** YYYY-MM-DD */
  date: string;
  /** HH:mm */
  time: string;
  onCreate: (kind: EventKind, date: string, time: string) => void;
};

/**
 * Envolve uma célula do calendário: clique com o botão direito abre um menu
 * para adicionar algo naquela data/hora. Repassa className e handlers (drag, click) para a célula.
 */
export function CalendarCellMenu({ date, time, onCreate, children, ...cell }: CellMenuProps) {
  return (
    <ContextMenu>
      <ContextMenuTrigger role="group" aria-label={formatLongDate(date, time)} tabIndex={0} {...cell}>
        {children}
      </ContextMenuTrigger>
      <ContextMenuContent className="min-w-56">
        <p className="px-3 py-1.5 text-xs text-foreground-muted">{formatLongDate(date, time)}</p>
        {OPTIONS.map(({ kind, label, Icon }) => (
          <ContextMenuItem key={kind} onClick={() => onCreate(kind, date, time)}>
            <Icon aria-hidden /> {label}
          </ContextMenuItem>
        ))}
      </ContextMenuContent>
    </ContextMenu>
  );
}
