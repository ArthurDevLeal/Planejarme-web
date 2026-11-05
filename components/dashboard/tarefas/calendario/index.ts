import { AgendaList } from "./agenda-list";
import { CalendarCellMenu } from "./calendar-cell-menu";
import { CalendarToolbar } from "./calendar-toolbar";
import { CalendarioContent } from "./content";
import { CalendarioRoot } from "./root";
import { CalendarioActions } from "./actions";
import { EventDetailsDialog } from "./event-details-card";
import { EventPill } from "./event-pill";
import { MonthGrid } from "./month-grid";
import { WeekGrid } from "./week-grid";

export type { CalendarEvent, CalendarView, EventKind } from "./types";

export const Calendario = {
  Root: CalendarioRoot,
  Actions: CalendarioActions,
  Content: CalendarioContent,
  Toolbar: CalendarToolbar,
  CellMenu: CalendarCellMenu,
  MonthGrid,
  WeekGrid,
  AgendaList,
  EventPill,
  EventDetailsDialog,
};
