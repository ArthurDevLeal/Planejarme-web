"use client";
import { createContext, useContext, type ReactNode } from "react";
import { RecordIntegrationContext } from "@/components/dashboard/new-record/integration";
import { useCalendarPage, type CalendarPageInitialData } from "@/hooks/use-calendar-page";
const CalendarContext = createContext<ReturnType<typeof useCalendarPage> | null>(null);
export function CalendarioRoot({ children, ...initial }: { children: ReactNode } & CalendarPageInitialData) {
  const value = useCalendarPage(initial);
  return <CalendarContext.Provider value={value}><RecordIntegrationContext.Provider value={value.recordIntegration}>{children}</RecordIntegrationContext.Provider></CalendarContext.Provider>;
}
export function useCalendar() {
  const context = useContext(CalendarContext);
  if (!context)
    throw new Error(
      "Os componentes do calendário devem estar dentro de Calendario.Root.",
    );
  return context;
}
