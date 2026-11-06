"use client";
import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";
import { RecordIntegrationContext } from "@/components/dashboard/new-record/integration";
import { useCalendarPage } from "@/hooks/use-calendar-page";
const CalendarContext = createContext<ReturnType<typeof useCalendarPage> | null>(null);
const subscribe = () => () => {};
export function CalendarioRoot({ children }: { children: ReactNode }) {
  const value = useCalendarPage();
  // A página é estática: renderizada no build, a grade nasceria com a data do build.
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  return <CalendarContext.Provider value={value}><RecordIntegrationContext.Provider value={value.recordIntegration}>{mounted && children}</RecordIntegrationContext.Provider></CalendarContext.Provider>;
}
export function useCalendar() {
  const context = useContext(CalendarContext);
  if (!context)
    throw new Error(
      "Os componentes do calendário devem estar dentro de Calendario.Root.",
    );
  return context;
}
