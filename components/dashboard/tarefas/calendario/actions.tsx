"use client";

import { IconCalendarPlus, IconSchool } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { NewRecord } from "@/components/dashboard/new-record";
import { useCalendar } from "./root";

export function CalendarioActions() {
  const {
    subjects,
    selectedDay,
    eventForm,
    setEventForm,
    openEventForm,
    openScheduleCreateForm,
  } = useCalendar();
  const disciplines = subjects.map((subject) => ({ id: subject.id, name: subject.name }));

  return (
    <>
      <Button
        size="lg"
        className="h-12"
        onClick={() => openEventForm("task", selectedDay, "08:00")}
      >
        <IconCalendarPlus aria-hidden /> Novo evento
      </Button>
      <Button size="lg" variant="outline" className="h-12" onClick={() => openScheduleCreateForm(selectedDay, "08:00")}>
        <IconSchool aria-hidden /> Nova aula
      </Button>
      <NewRecord.SingleFormDialog
        type="calendar"
        disciplines={disciplines}
        hideTrigger
        open={eventForm.open}
        onOpenChange={(open) => setEventForm((state) => ({ ...state, open }))}
        title="Novo evento no calendário"
        description="Defina o tipo, a disciplina, o dia e o horário."
        calendar={{
          defaults: {
            kind: eventForm.kind === "class" ? "task" : eventForm.kind,
            date: eventForm.date,
            time: eventForm.time,
          },
        }}
      />
    </>
  );
}
