"use client";
import { CalendarSkeleton } from "../../skeletons/calendar";
import { Dashboard } from "@/components/dashboard";
import { NewRecord } from "@/components/dashboard/new-record";
import { Button } from "@/components/ui/button";
import { IconChevronDown, IconChevronUp } from "@tabler/icons-react";
import { AgendaList } from "./agenda-list";
import { CalendarToolbar } from "./calendar-toolbar";
import { EventDetailsCard } from "./event-details-card";
import { MonthGrid } from "./month-grid";
import { WeekGrid } from "./week-grid";
import { useCalendar } from "./root";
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
    undefinedDays,
    undefinedHasMore,
    undefinedExpanded,
    setUndefinedExpanded,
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
            {...calendarState}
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

      {view === "list" && listHasMore && <div className="flex justify-center"><Button type="button" variant="outline" onClick={() => setListExpanded((value) => !value)}>{listExpanded ? <IconChevronUp /> : <IconChevronDown />}{listExpanded ? "Mostrar menos" : "Ver mais eventos"}</Button></div>}

      {undefinedDays.length > 0 && (
        <div className="flex flex-col items-center gap-3">
          <Dashboard.Card className="w-full">
            <Dashboard.Card.Header>
              <Dashboard.Card.Title>Sem definição</Dashboard.Card.Title>
              <Dashboard.Card.Description>Eventos cadastrados sem horário definido.</Dashboard.Card.Description>
            </Dashboard.Card.Header>
            <Dashboard.Card.Content>
              <AgendaList
                days={undefinedDays}
                selectedId={selectedId}
                onSelectEvent={setSelectedId}
                onToggleTask={toggleTask}
              />
            </Dashboard.Card.Content>
          </Dashboard.Card>
          {undefinedHasMore && <Button type="button" variant="outline" onClick={() => setUndefinedExpanded((value) => !value)}>{undefinedExpanded ? <IconChevronUp /> : <IconChevronDown />}{undefinedExpanded ? "Mostrar menos" : "Ver mais eventos"}</Button>}
        </div>
      )}

      <EventDetailsCard
        isLoading={calendarState.isLoading}
        error={calendarState.error}
        event={selectedEvent}
        absence={selectedEvent ? absences[selectedEvent.subject] : undefined}
        subject={subjects.find((s) => s.name === selectedEvent?.subject)}
        onToggleTask={toggleTask}
        onRegisterAbsence={registerAbsence}
        onAction={onEventAction}
        onEditSchedule={openScheduleForm}
      />
      {scheduleEditor && <NewRecord.SingleFormDialog type="schedule" disciplines={subjects.map((subject) => ({ id: subject.id, name: subject.name }))} hideTrigger open onOpenChange={(open) => { if (!open) setScheduleEditor(null); }} schedule={scheduleEditor} title={scheduleEditor.defaults.mode === "create" ? "Nova aula" : "Editar horário da aula"} description={scheduleEditor.defaults.mode === "create" ? "Escolha a disciplina, os dias e a duração da aula." : "Defina o horário padrão ou altere apenas esta aula."} />}
    </div>
  );
}
