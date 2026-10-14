"use client";

import type { AsyncCardProps } from "../../card-state";
import { EventDetailsSkeleton } from "../../skeletons/calendar";
import { Dashboard } from "@/components/dashboard";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { academicDate } from "@/lib/academic-date";
import {
  IconCalculator,
  IconFolder,
  IconPaperclip,
  IconBrandWhatsapp,
} from "@tabler/icons-react";
import type { ReactNode } from "react";
import type {
  AbsenceCount,
  CalendarEvent,
  SubjectMeta,
  TaskStatus,
} from "./types";
import { RISK_DOT, RISK_LABEL, formatLongDate, getRiskLevel } from "./utils";

const KIND_LABEL = {
  class: "Aula",
  evaluation: "Prova",
  task: "Tarefa",
} as const;
const STATUS_LABEL: Record<TaskStatus, string> = {
  pending: "Pendente",
  done: "Concluída",
  late: "Atrasada",
};
const STATUS_TEXT: Record<TaskStatus, string> = {
  pending: "text-foreground",
  done: "text-affirmative",
  late: "text-destructive",
};

function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-0.5", className)}>
      <dt className="text-xs text-foreground-muted">{label}</dt>
      <dd className="text-sm font-semibold">{children}</dd>
    </div>
  );
}

interface EventDetailsCardProps extends AsyncCardProps {
  event: CalendarEvent | null;
  absence?: AbsenceCount;
  subject?: SubjectMeta;
  onToggleTask: (id: string) => void;
  onRegisterAbsence: (event: CalendarEvent) => void;
  onEditSchedule?: (event: CalendarEvent) => void;
  /** Ações ainda sem tela própria (editar prova, lançar nota, ver materiais...). */
  onAction?: (
    action: "edit-evaluation" | "add-grade" | "materials" | "open-attachment",
    event: CalendarEvent,
  ) => void;
}

export function EventDetailsCard({
  event,
  absence,
  subject,
  onToggleTask,
  onRegisterAbsence,
  onEditSchedule,
  onAction,
  ...state
}: EventDetailsCardProps) {
  if (!event) {
    return (
      <Dashboard.Card
        {...state}
        requestKey="calendar-details"
        skeleton={
          <EventDetailsSkeleton
            event={event}
            absence={absence}
            subject={subject}
          />
        }
      >
        <Dashboard.Card.Header>
          <Dashboard.Card.Title>Detalhes do evento</Dashboard.Card.Title>
          <Dashboard.Card.Description>
            Selecione uma aula, prova ou tarefa no calendário para ver os
            detalhes.
          </Dashboard.Card.Description>
        </Dashboard.Card.Header>
      </Dashboard.Card>
    );
  }

  const risk = absence ? getRiskLevel(absence) : null;
  const futureClass = event.kind === "class" && event.date > academicDate();

  return (
    <Dashboard.Card
      {...state}
      requestKey="calendar-details"
      skeleton={
        <EventDetailsSkeleton
          event={event}
          absence={absence}
          subject={subject}
        />
      }
    >
      <Dashboard.Card.Header>
        <p className="text-xs font-medium text-foreground-muted">
          {KIND_LABEL[event.kind]}
        </p>
        <Dashboard.Card.Title>{event.title}</Dashboard.Card.Title>
        <Dashboard.Card.Description>
          {formatLongDate(event.date, event.time)}
        </Dashboard.Card.Description>
      </Dashboard.Card.Header>

      <Dashboard.Card.Content className="flex flex-col gap-5">
        <dl className="grid grid-cols-1 gap-5 @sm/card:grid-cols-2 @2xl/card:grid-cols-3">
          <Field label="Disciplina">{event.subject}</Field>

          {event.kind === "evaluation" && (
            <>
              <Field label="Conteúdo">{event.content}</Field>
              <Field label="Peso">
                {event.weight?.toFixed(1)} (
                {Math.round((event.weight ?? 0) * 10)}%)
              </Field>
              <Field label="Status" className="@2xl/card:col-start-3">
                <span
                  className={
                    event.grade == null ? "text-chart-3" : "text-affirmative"
                  }
                >
                  {event.grade == null
                    ? "Pendente (sem nota)"
                    : `Nota ${event.grade.toFixed(2)}`}
                </span>
              </Field>
            </>
          )}

          {event.kind === "task" && event.status && (
            <>
              <Field label="Prioridade">{event.priority}</Field>
              <Field label="Status">
                <span className={STATUS_TEXT[event.status]}>
                  {STATUS_LABEL[event.status]}
                </span>
              </Field>
            </>
          )}

          {event.kind === "class" && absence && risk && (
            <Field label="Frequência no semestre">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className={cn("size-2.5 rounded-full", RISK_DOT[risk])}
                  aria-hidden
                />
                Faltas: {absence.used}/{absence.max} · {RISK_LABEL[risk]}
              </span>
            </Field>
          )}

          {(event.room || event.professor) && (
            <Field
              label={event.kind === "task" ? "Professor" : "Local / professor"}
            >
              {[event.room, event.professor].filter(Boolean).join(" · ")}
            </Field>
          )}
        </dl>

        {event.kind === "evaluation" && event.targetAverage != null && (
          <p className="flex items-center gap-2 text-xs text-foreground-muted">
            <IconCalculator className="size-4" aria-hidden />
            Conectado à calculadora: média para aprovação{" "}
            {event.targetAverage.toFixed(1)}
          </p>
        )}

        <div className="flex flex-wrap gap-2">
          {event.kind === "evaluation" && (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => onAction?.("edit-evaluation", event)}
              >
                Editar prova
              </Button>
              <Button
                type="button"
                onClick={() => onAction?.("add-grade", event)}
              >
                + Lançar nota
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => onAction?.("materials", event)}
              >
                <IconFolder className="size-4" aria-hidden /> Ver materiais
              </Button>
            </>
          )}

          {event.kind === "task" && (
            <>
              <Button type="button" onClick={() => onToggleTask(event.id)}>
                {event.status === "done"
                  ? "Reabrir tarefa"
                  : "Marcar como concluída"}
              </Button>
              {event.attachment && (
                <a
                  href={event.attachment.href}
                  className={buttonVariants({ variant: "outline" })}
                  onClick={() => onAction?.("open-attachment", event)}
                >
                  <IconPaperclip className="size-4" aria-hidden />{" "}
                  {event.attachment.label}
                </a>
              )}
            </>
          )}

          {event.kind === "class" && (
            <>
              <Button type="button" variant="outline" onClick={() => onEditSchedule?.(event)}>
                Editar horário
              </Button>
              <Button
                type="button"
                disabled={!absence || absence.used >= absence.max || futureClass}
                onClick={() => onRegisterAbsence(event)}
              >
                + Registrar falta
              </Button>
              {subject?.whatsappHref && (
                <a
                  href={subject.whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className={buttonVariants({ variant: "outline" })}
                >
                  <IconBrandWhatsapp className="size-4" aria-hidden /> Abrir
                  WhatsApp da turma
                </a>
              )}
            </>
          )}
        </div>
      </Dashboard.Card.Content>
    </Dashboard.Card>
  );
}
