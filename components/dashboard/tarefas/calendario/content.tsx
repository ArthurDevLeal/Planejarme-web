"use client";
import type { AsyncCardProps } from "../../card-state";
import { CalendarSkeleton } from "../../skeletons/calendar";
import { Dashboard } from "@/components/dashboard";
import { AgendaList } from "./agenda-list";
import { CalendarToolbar } from "./calendar-toolbar";
import { EventDetailsCard } from "./event-details-card";
import { MonthGrid } from "./month-grid";
import { WeekGrid } from "./week-grid";
import { useCalendar } from "./root";
interface CalendarioContentProps extends AsyncCardProps {
  detailsLoading?: boolean;
  detailsError?: string | null;
}
export function CalendarioContent({
  detailsLoading,
  detailsError,
  ...state
}: CalendarioContentProps) {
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
    onToday,
  } = useCalendar();
  return (
    <div className="flex min-h-0 flex-col gap-5">
      <Dashboard.Card className="px-4 md:px-8">
        <Dashboard.Card.Content>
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
        </Dashboard.Card.Content>
      </Dashboard.Card>

      <Dashboard.Card
        {...state}
        requestKey="calendar-events"
        skeleton={
          <CalendarSkeleton
            view={view}
            cursor={cursor}
            eventsByDay={eventsByDay}
            selectedDay={selectedDay}
            listDays={listDays}
          />
        }
        className="px-4 py-4 md:px-8 md:py-6"
      >
        <Dashboard.Card.Content className="flex flex-col gap-4">
          {view === "month" && (
            <>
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
              <div className="@3xl/card:hidden">
                <AgendaList
                  days={[
                    {
                      date: selectedDay,
                      events: eventsByDay.get(selectedDay) ?? [],
                    },
                  ].filter((d) => d.events.length > 0)}
                  emptyMessage="Nada marcado para este dia."
                  selectedId={selectedId}
                  onSelectEvent={setSelectedId}
                  onToggleTask={toggleTask}
                />
              </div>
            </>
          )}

          {view === "week" && (
            <WeekGrid
              cursor={cursor}
              today={today}
              eventsByDay={eventsByDay}
              selectedId={selectedId}
              onSelectEvent={setSelectedId}
              onToggleTask={toggleTask}
              onCreate={openEventForm}
              onMoveEvent={moveEvent}
            />
          )}

          {view === "list" && (
            <AgendaList
              days={listDays}
              selectedId={selectedId}
              onSelectEvent={setSelectedId}
              onToggleTask={toggleTask}
            />
          )}
        </Dashboard.Card.Content>
      </Dashboard.Card>

      <EventDetailsCard
        isLoading={detailsLoading}
        error={detailsError}
        event={selectedEvent}
        absence={selectedEvent ? absences[selectedEvent.subject] : undefined}
        subject={subjects.find((s) => s.name === selectedEvent?.subject)}
        onToggleTask={toggleTask}
        onRegisterAbsence={registerAbsence}
      />
    </div>
  );
}
