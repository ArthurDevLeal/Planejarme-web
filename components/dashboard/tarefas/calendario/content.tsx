"use client";
import { CalendarSkeleton } from "../../skeletons/calendar";
import { Dashboard } from "@/components/dashboard";
import { NewRecord } from "@/components/dashboard/new-record";
import { Button } from "@/components/ui/button";
import { IconChevronDown, IconChevronUp } from "@tabler/icons-react";
import { MotionConfig } from "motion/react";
import { AgendaList } from "./agenda-list";
import { CalendarRail } from "./calendar-rail";
import { CalendarToolbar } from "./calendar-toolbar";
import { EventDetailsDialog } from "./event-details-card";
import { MonthGrid } from "./month-grid";
import { WeekGrid } from "./week-grid";
import { useCalendar } from "./root";

const WEEK_SPRING = { type: "spring", stiffness: 300, damping: 30 } as const;

export function CalendarioContent() {
  const {
    today,
    subjects,
    view,
    cursor,
    subject,
    search,
    selectedId,
    selectedDay,
    selectedEvent,
    absences,
    eventsByDay,
    listDays,
    listHasMore,
    listExpanded,
    setListExpanded,
    direction,
    state: calendarState,
    setView,
    setSubject,
    setSearch,
    setSelectedId,
    setSelectedDay,
    shift,
    toggleTask,
    registerAbsence,
    openEventForm,
    moveEvent,
    onEventAction,
    openScheduleForm,
    scheduleEditor,
    setScheduleEditor,
    onToday,
  } = useCalendar();

  return (
    <MotionConfig reducedMotion="user" transition={WEEK_SPRING}>
      <div className="@container/cal min-h-0">
        <div className="flex flex-col gap-5 @5xl/cal:flex-row @5xl/cal:items-start">
          <div className="w-full min-w-0 flex-1">
          {/* A grade vazia é o estado vazio: é nela que o aluno cria o primeiro evento. */}
          <Dashboard.Card
            {...calendarState}
            isEmpty={false}
            requestKey="calendar-events"
            skeleton={<CalendarSkeleton view={view} cursor={cursor} eventsByDay={eventsByDay} selectedDay={selectedDay} listDays={listDays} />}
            className="px-3 py-4 md:px-6 md:py-5"
          >
            <Dashboard.Card.Content className="flex flex-col gap-4">
              <CalendarToolbar
                view={view}
                cursor={cursor}
                subjects={subjects.map((s) => s.name)}
                subject={subject}
                search={search}
                onViewChange={setView}
                onShift={shift}
                onToday={onToday}
                onSubjectChange={setSubject}
                onSearchChange={setSearch}
              />

              {view === "week" && (
                <WeekGrid
                  cursor={cursor}
                  today={today}
                  eventsByDay={eventsByDay}
                  selectedId={selectedId}
                  selectedDay={selectedDay}
                  direction={direction}
                  onSelectEvent={setSelectedId}
                  onSelectDay={setSelectedDay}
                  onToggleTask={toggleTask}
                  onCreate={openEventForm}
                  onMoveEvent={moveEvent}
                />
              )}

              {view === "month" && (
                <MonthGrid
                  cursor={cursor}
                  today={today}
                  eventsByDay={eventsByDay}
                  selectedId={selectedId}
                  selectedDay={selectedDay}
                  onSelectEvent={setSelectedId}
                  onSelectDay={setSelectedDay}
                  onToggleTask={toggleTask}
                  onCreate={openEventForm}
                  onMoveEvent={moveEvent}
                />
              )}

              {view === "list" && (
                <>
                  <AgendaList days={listDays} selectedId={selectedId} onSelectEvent={setSelectedId} onToggleTask={toggleTask} />
                  {listHasMore && (
                    <div className="flex justify-center">
                      <Button type="button" variant="outline" onClick={() => setListExpanded((value) => !value)}>
                        {listExpanded ? <IconChevronUp /> : <IconChevronDown />}
                        {listExpanded ? "Mostrar menos" : "Ver mais eventos"}
                      </Button>
                    </div>
                  )}
                </>
              )}
            </Dashboard.Card.Content>
          </Dashboard.Card>
          </div>

          <CalendarRail />
        </div>

        <EventDetailsDialog
          event={selectedEvent}
          absence={selectedEvent ? absences[selectedEvent.subject] : undefined}
          subject={subjects.find((s) => s.name === selectedEvent?.subject)}
          onClose={() => setSelectedId(null)}
          onToggleTask={toggleTask}
          onRegisterAbsence={registerAbsence}
          onAction={onEventAction}
          onEditSchedule={(event) => {
            setSelectedId(null);
            openScheduleForm(event);
          }}
        />
        {scheduleEditor && <NewRecord.SingleFormDialog type="schedule" disciplines={subjects.map((subject) => ({ id: subject.id, name: subject.name }))} hideTrigger open onOpenChange={(open) => { if (!open) setScheduleEditor(null); }} schedule={scheduleEditor} title={scheduleEditor.defaults.mode === "create" ? "Nova aula" : "Editar horário da aula"} description={scheduleEditor.defaults.mode === "create" ? "Escolha a disciplina, os dias e a duração da aula." : "Defina o horário padrão ou altere apenas esta aula."} />}
      </div>
    </MotionConfig>
  );
}
