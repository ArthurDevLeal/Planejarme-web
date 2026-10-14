import { Skeleton } from "@/components/ui/skeleton";
import {
  SkeletonAction,
  SkeletonHeader,
  SkeletonIcon,
  SkeletonText,
} from "../skeleton-parts";
import type {
  AbsenceCount,
  CalendarEvent,
  CalendarView,
  SubjectMeta,
} from "../tarefas/calendario/types";
import {
  WEEKDAYS_SHORT,
  RISK_LABEL,
  formatLongDate,
  fromKey,
  getMonthGrid,
  getRiskLevel,
  getWeekDays,
  toKey,
} from "../tarefas/calendario/utils";
import { cn } from "@/lib/utils";

function EventSkeleton({
  event,
  full = false,
}: {
  event: CalendarEvent;
  full?: boolean;
}) {
  return (
    <div className="flex min-w-0 items-center gap-1.5 rounded-md border border-transparent px-1.5 py-1 text-xs leading-tight">
      <SkeletonIcon
        className={cn(
          "size-3.5",
          event.kind === "task" && "calendar-skeleton-checkbox",
        )}
      />
      <SkeletonText
        className={cn("min-w-0 flex-1 font-medium", !full && "truncate")}
      >
        <span data-skeleton-control className="block">
          {event.time} {event.title}
        </span>
      </SkeletonText>
    </div>
  );
}

function AgendaSkeleton({
  days,
  emptyMessage = "Nenhum compromisso neste período.",
}: {
  days: { date: string; events: CalendarEvent[] }[];
  emptyMessage?: string;
}) {
  if (!days.length)
    return (
      <div className="py-8 text-center">
        <SkeletonText className="mx-auto text-sm">{emptyMessage}</SkeletonText>
      </div>
    );
  return (
    <div className="flex flex-col gap-5">
      {days.map(({ date, events }) => (
        <div key={date} className="flex flex-col gap-2">
          <SkeletonText className="skeleton-heading text-sm font-semibold capitalize">
            {new Intl.DateTimeFormat("pt-BR", {
              weekday: "long",
              day: "numeric",
              month: "long",
            }).format(fromKey(date))}
          </SkeletonText>
          <div className="flex flex-col gap-5">
            {events.map((event) => (
              <EventSkeleton key={event.id} event={event} full />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

interface CalendarSkeletonProps {
  view: CalendarView;
  cursor: Date;
  eventsByDay: Map<string, CalendarEvent[]>;
  selectedDay: string;
  listDays: { date: string; events: CalendarEvent[] }[];
}

export function CalendarSkeleton({
  view,
  cursor,
  eventsByDay,
  selectedDay,
  listDays,
}: CalendarSkeletonProps) {
  if (view === "list") return <AgendaSkeleton days={listDays} />;
  if (view === "week") {
    const days = getWeekDays(cursor);
    return (
      <div className="min-w-0 max-w-full overflow-x-auto overscroll-x-contain rounded-2xl border border-border bg-surface">
        <div className="grid min-w-[760px] grid-cols-[3.5rem_repeat(7,minmax(0,1fr))]">
          <div className="border-b border-border bg-surface-muted" />
          {days.map((day) => (
            <div
              key={toKey(day)}
              className="flex items-center gap-1.5 border-b border-l border-border bg-surface-muted px-2 py-2"
            >
              <SkeletonText className="text-xs font-semibold">
                {WEEKDAYS_SHORT[day.getDay()]}
              </SkeletonText>
              <SkeletonIcon className="size-6 rounded-full" />
            </div>
          ))}
          {Array.from({ length: 17 }, (_, index) => index + 7).map((hour) => (
            <div key={hour} className="contents">
              <div className="border-b border-border px-2 py-2">
                <SkeletonText className="text-xs tabular-nums">
                  {String(hour).padStart(2, "0")}:00
                </SkeletonText>
              </div>
              {days.map((day) => (
                <div
                  key={toKey(day)}
                  className="flex min-h-12 min-w-0 flex-col gap-1 border-b border-l border-border p-1"
                >
                  {(eventsByDay.get(toKey(day)) ?? [])
                    .filter((event) => event.time !== null && Number(event.time.slice(0, 2)) === hour)
                    .map((event) => (
                      <EventSkeleton key={event.id} event={event} />
                    ))}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  }
  const selectedEvents = eventsByDay.get(selectedDay) ?? [];
  return (
    <div className="flex flex-col gap-4">
      <div className="overflow-hidden rounded-2xl border border-border bg-surface">
        <div className="grid grid-cols-7 border-b border-border bg-surface-muted">
          {WEEKDAYS_SHORT.map((day) => (
            <div key={day} className="px-2 py-2 md:px-3">
              <SkeletonText className="text-xs font-semibold">
                {day}
              </SkeletonText>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {getMonthGrid(cursor).map((day) => {
            const events = eventsByDay.get(toKey(day)) ?? [];
            return (
              <div
                key={toKey(day)}
                className="block min-h-16 min-w-0 border-b border-r border-border p-1 @3xl/card:min-h-28 @3xl/card:p-2 [&:nth-child(7n)]:border-r-0"
              >
                <Skeleton className="mb-1 inline-grid size-6 place-items-center rounded-full text-xs font-semibold text-transparent">
                  {day.getDate()}
                </Skeleton>
                <div className="hidden flex-col gap-1 @3xl/card:flex">
                  {events.slice(0, 3).map((event) => (
                    <EventSkeleton key={event.id} event={event} />
                  ))}
                  {events.length > 3 && (
                    <SkeletonText className="px-1 text-xs font-medium">
                      +{events.length - 3}{" "}
                      {events.length === 4 ? "evento" : "eventos"}
                    </SkeletonText>
                  )}
                </div>
                <div className="flex flex-wrap gap-0.5 @3xl/card:hidden">
                  {events.slice(0, 6).map((event) => (
                    <Skeleton
                      key={event.id}
                      className="size-1.5 rounded-full"
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="@3xl/card:hidden">
        <AgendaSkeleton
          days={
            selectedEvents.length
              ? [{ date: selectedDay, events: selectedEvents }]
              : []
          }
          emptyMessage="Nada marcado para este dia."
        />
      </div>
    </div>
  );
}

function FieldSkeleton({
  label,
  value,
  className,
}: {
  label: string;
  value?: string;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-0.5", className)}>
      <SkeletonText className="text-xs">{label}</SkeletonText>
      <SkeletonText className="text-sm font-semibold">
        {value || "Conteúdo"}
      </SkeletonText>
    </div>
  );
}

export function EventDetailsSkeleton({
  event,
  absence,
  subject,
}: {
  event: CalendarEvent | null;
  absence?: AbsenceCount;
  subject?: SubjectMeta;
}) {
  if (!event)
    return (
      <SkeletonHeader
        title="Detalhes do evento"
        description="Selecione uma aula, prova ou tarefa no calendário para ver os detalhes."
      />
    );
  return (
    <>
      <div className="flex flex-col gap-2">
        <SkeletonText className="text-xs font-medium">
          {{ class: "Aula", evaluation: "Prova", task: "Tarefa" }[event.kind]}
        </SkeletonText>
        <SkeletonText className="skeleton-heading text-lg font-semibold">
          {event.title}
        </SkeletonText>
        <SkeletonText className="text-sm">
          {formatLongDate(event.date, event.time)}
        </SkeletonText>
      </div>
      <div className="flex flex-col gap-5">
        <div className="grid grid-cols-1 gap-5 @sm/card:grid-cols-2 @2xl/card:grid-cols-3">
          <FieldSkeleton label="Disciplina" value={event.subject} />
          {event.kind === "evaluation" && (
            <>
              <FieldSkeleton label="Conteúdo" value={event.content} />
              <FieldSkeleton
                label="Peso"
                value={`${event.weight?.toFixed(1)} (${Math.round((event.weight ?? 0) * 10)}%)`}
              />
              <FieldSkeleton
                label="Status"
                className="@2xl/card:col-start-3"
                value={
                  event.grade == null
                    ? "Pendente (sem nota)"
                    : `Nota ${event.grade.toFixed(2)}`
                }
              />
            </>
          )}
          {event.kind === "task" && event.status && (
            <>
              <FieldSkeleton label="Prioridade" value={event.priority} />
              <FieldSkeleton
                label="Status"
                value={
                  { pending: "Pendente", done: "Concluída", late: "Atrasada" }[
                    event.status
                  ]
                }
              />
            </>
          )}
          {event.kind === "class" && absence && (
            <div className="flex flex-col gap-0.5">
              <SkeletonText className="text-xs">
                Frequência no semestre
              </SkeletonText>
              <div className="text-sm font-semibold">
                <div className="inline-flex items-center gap-1.5">
                  <SkeletonIcon className="size-2.5 rounded-full" />
                  <SkeletonText className="text-sm font-semibold">
                    Faltas: {absence.used}/{absence.max} ·{" "}
                    {RISK_LABEL[getRiskLevel(absence)]}
                  </SkeletonText>
                </div>
              </div>
            </div>
          )}
          {(event.room || event.professor) && (
            <FieldSkeleton
              label={event.kind === "task" ? "Professor" : "Local / professor"}
              value={[event.room, event.professor].filter(Boolean).join(" · ")}
            />
          )}
        </div>
        {event.kind === "evaluation" && event.targetAverage != null && (
          <div className="flex items-center gap-2">
            <SkeletonIcon className="size-4" />
            <SkeletonText className="text-xs">
              Conectado à calculadora: média para aprovação{" "}
              {event.targetAverage.toFixed(1)}
            </SkeletonText>
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          {event.kind === "evaluation" && (
            <>
              <SkeletonAction size="default">Editar prova</SkeletonAction>
              <SkeletonAction size="default">+ Lançar nota</SkeletonAction>
              <SkeletonAction size="default" icon>
                Ver materiais
              </SkeletonAction>
            </>
          )}
          {event.kind === "task" && (
            <>
              <SkeletonAction size="default">
                {event.status === "done"
                  ? "Reabrir tarefa"
                  : "Marcar como concluída"}
              </SkeletonAction>
              {event.attachment && (
                <SkeletonAction size="default" icon>
                  {event.attachment.label}
                </SkeletonAction>
              )}
            </>
          )}
          {event.kind === "class" && (
            <>
              <SkeletonAction size="default">+ Registrar falta</SkeletonAction>
              {subject?.whatsappHref && (
                <SkeletonAction size="default" icon>
                  Abrir WhatsApp da turma
                </SkeletonAction>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
