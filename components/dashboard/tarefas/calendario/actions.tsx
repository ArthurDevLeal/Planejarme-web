"use client";

import { IconCalendarPlus } from "@tabler/icons-react";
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
    addEvent,
  } = useCalendar();
  const disciplines = subjects.map((subject) => ({
    id: subject.name,
    name: subject.name,
  }));

  return (
    <>
      <Button
        size="lg"
        className="h-12"
        onClick={() => openEventForm("task", selectedDay, "08:00")}
      >
        <IconCalendarPlus aria-hidden /> Novo evento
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
            kind: eventForm.kind,
            date: eventForm.date,
            time: eventForm.time,
          },
          onSubmit: addEvent,
        }}
      />
    </>
  );
}
