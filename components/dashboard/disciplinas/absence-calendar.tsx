"use client";
import { useMemo, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { IconCalendarEvent } from "@tabler/icons-react";
import { MonthGrid } from "@/components/dashboard/tarefas/calendario/month-grid";
import type { CalendarEvent } from "@/components/dashboard/tarefas/calendario/types";
import { groupByDay } from "@/components/dashboard/tarefas/calendario/utils";
import type { Discipline } from "@/schemas/dashboard/discipline-schema";
import { academicDate } from "@/lib/academic-date";

export function DisciplineAbsenceCalendar({ discipline, open, onOpenChange, onRegister, saving }: { discipline: Discipline; open: boolean; onOpenChange: (open: boolean) => void; onRegister: (scheduleId: string, date: string) => void; saving?: boolean }) {
  const today = academicDate();
  const start = discipline.schedules?.[0]?.attendanceSince?.slice(0, 10) ?? today;
  const [cursor, setCursor] = useState(new Date(`${today}T12:00:00Z`));
  const [selectedDay, setSelectedDay] = useState(today);
  const events = useMemo(() => {
    const result: CalendarEvent[] = [];
    for (const schedule of discipline.schedules ?? []) {
      const scheduleStart = schedule.attendanceSince?.slice(0, 10) ?? start;
      const day = new Date(`${scheduleStart}T12:00:00Z`);
      const end = new Date(`${scheduleStart}T12:00:00Z`); end.setUTCDate(end.getUTCDate() + 15 * 7 - 1);
      while (day <= end) {
        const date = day.toISOString().slice(0, 10);
        if (day.getUTCDay() === schedule.dayOfWeek) {
          const attendance = schedule.attendances?.find((item) => item.date.slice(0, 10) === date);
          result.push({ id: `${schedule.id}:${date}`, kind: "class", title: attendance?.attended ? "Presença registrada" : date > today ? "Aula programada" : "Registrar falta", subject: discipline.name, date, time: schedule.startTime ?? "00:00", tone: -1 });
        }
        day.setUTCDate(day.getUTCDate() + 1);
      }
    }
    return result;
  }, [discipline, start, today]);
  const eventsByDay = useMemo(() => groupByDay(events), [events]);
  const selectedEvents = eventsByDay.get(selectedDay) ?? [];
  const isLimitReached = discipline.workloadHours > 0 && discipline.absences >= discipline.workloadHours;
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="sm:max-w-4xl"><DialogHeader><DialogTitle>Registrar falta — {discipline.name}</DialogTitle><DialogDescription>Selecione um dia em que havia aula dentro das 15 semanas do semestre. Datas futuras ficam visíveis, mas só é possível registrar uma falta após a aula.</DialogDescription></DialogHeader><MonthGrid cursor={cursor} today={new Date(`${today}T12:00:00Z`)} eventsByDay={eventsByDay} selectedId={null} selectedDay={selectedDay} onSelectEvent={() => undefined} onSelectDay={setSelectedDay} onToggleTask={() => undefined} onCreate={() => undefined} onMoveEvent={() => undefined} /><div className="flex flex-col gap-2"><p className="text-sm font-medium">Aulas em {new Date(`${selectedDay}T12:00:00Z`).toLocaleDateString("pt-BR")}:</p>{selectedEvents.length ? selectedEvents.map((event) => { const scheduleId = event.id.split(":")[0]; const attended = discipline.schedules?.find((schedule) => schedule.id === scheduleId)?.attendances?.some((item) => item.date.slice(0, 10) === selectedDay && item.attended); const future = selectedDay > today; return <div key={event.id} className="flex items-center justify-between gap-3 rounded-xl border p-3"><span>{event.time} • {attended ? "Presença registrada" : future ? "Aula futura" : "Sem presença"}</span><Button size="sm" disabled={saving || attended || future || isLimitReached} onClick={() => onRegister(scheduleId, selectedDay)}><IconCalendarEvent />{attended ? "Presença registrada" : future ? "Aula futura" : isLimitReached ? "Limite atingido" : "Registrar falta"}</Button></div>; }) : <p className="text-sm text-muted-foreground">Não há aula desta disciplina neste dia.</p>}</div><div className="flex gap-2"><Button variant="outline" onClick={() => setCursor((value) => new Date(value.getFullYear(), value.getMonth() - 1, 1))}>Mês anterior</Button><Button variant="outline" onClick={() => setCursor((value) => new Date(value.getFullYear(), value.getMonth() + 1, 1))}>Próximo mês</Button></div></DialogContent></Dialog>;
}
