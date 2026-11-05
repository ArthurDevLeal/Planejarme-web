"use client";

import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { academicDate } from "@/lib/academic-date";
import { cn } from "@/lib/utils";
import { IconBrandWhatsapp, IconCalculator, IconFolder, IconPaperclip } from "@tabler/icons-react";
import type { ReactNode } from "react";
import { KindIcon } from "./event-pill";
import type { AbsenceCount, CalendarEvent, SubjectMeta, TaskStatus } from "./types";
import { RISK_DOT, RISK_LABEL, formatLongDate, getRiskLevel, toneAt } from "./utils";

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

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <dt className="text-xs text-foreground-muted">{label}</dt>
      <dd className="text-sm font-semibold">{children}</dd>
    </div>
  );
}

interface EventDetailsDialogProps {
  event: CalendarEvent | null;
  absence?: AbsenceCount;
  subject?: SubjectMeta;
  onClose: () => void;
  onToggleTask: (id: string) => void;
  onRegisterAbsence: (event: CalendarEvent) => void;
  onEditSchedule?: (event: CalendarEvent) => void;
  /** Ações ainda sem tela própria (editar prova, lançar nota, ver materiais...). */
  onAction?: (action: "edit-evaluation" | "add-grade" | "materials" | "open-attachment", event: CalendarEvent) => void;
}

export function EventDetailsDialog({
  event,
  absence,
  subject,
  onClose,
  onToggleTask,
  onRegisterAbsence,
  onEditSchedule,
  onAction,
}: EventDetailsDialogProps) {
  const risk = absence ? getRiskLevel(absence) : null;
  const futureClass = event?.kind === "class" && event.date > academicDate();
  const tone = toneAt(event?.tone ?? -1);

  return (
    <Dialog open={event !== null} onOpenChange={(open) => !open && onClose()}>
      {event && (
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <span style={{ backgroundColor: tone.bg, color: tone.ink }} className="flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold">
              <KindIcon event={event} className="size-3.5" />
              {KIND_LABEL[event.kind]}
            </span>
            <DialogTitle className="text-lg font-bold">{event.title}</DialogTitle>
            <DialogDescription className="first-letter:uppercase">{formatLongDate(event.date, event.time)}</DialogDescription>
          </DialogHeader>

          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Disciplina">{event.subject}</Field>

            {event.kind === "evaluation" && (
              <>
                {event.content && <Field label="Conteúdo">{event.content}</Field>}
                <Field label="Peso">
                  {event.weight?.toFixed(1)} ({Math.round((event.weight ?? 0) * 10)}%)
                </Field>
                <Field label="Status">
                  <span className={event.grade == null ? "text-[#9A5300]" : "text-affirmative"}>
                    {event.grade == null ? "Pendente (sem nota)" : `Nota ${event.grade.toFixed(2)}`}
                  </span>
                </Field>
              </>
            )}

            {event.kind === "task" && event.status && (
              <>
                <Field label="Prioridade">{event.priority}</Field>
                <Field label="Status">
                  <span className={STATUS_TEXT[event.status]}>{STATUS_LABEL[event.status]}</span>
                </Field>
              </>
            )}

            {event.kind === "class" && absence && risk && (
              <Field label="Frequência no semestre">
                <span className="inline-flex items-center gap-1.5">
                  <span className={cn("size-2.5 rounded-full", RISK_DOT[risk])} aria-hidden />
                  Faltas: {absence.used}/{absence.max} · {RISK_LABEL[risk]}
                </span>
              </Field>
            )}

            {(event.room || event.professor) && (
              <Field label={event.kind === "task" ? "Professor" : "Local / professor"}>
                {[event.room, event.professor].filter(Boolean).join(" · ")}
              </Field>
            )}
          </dl>

          {event.kind === "evaluation" && event.targetAverage != null && (
            <p className="flex items-center gap-2 text-xs text-foreground-muted">
              <IconCalculator className="size-4" aria-hidden />
              Conectado à calculadora: média para aprovação {event.targetAverage.toFixed(1)}
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            {event.kind === "evaluation" && (
              <>
                <Button type="button" onClick={() => onAction?.("add-grade", event)} className="px-4">
                  + Lançar nota
                </Button>
                <Button type="button" variant="outline" onClick={() => onAction?.("edit-evaluation", event)} className="px-4">
                  Editar prova
                </Button>
                <Button type="button" variant="outline" onClick={() => onAction?.("materials", event)} className="px-4">
                  <IconFolder className="size-4" aria-hidden /> Ver materiais
                </Button>
              </>
            )}

            {event.kind === "task" && (
              <>
                <Button type="button" onClick={() => onToggleTask(event.id)} className="px-4">
                  {event.status === "done" ? "Reabrir tarefa" : "Marcar como concluída"}
                </Button>
                {event.attachment && (
                  <a href={event.attachment.href} className={buttonVariants({ variant: "outline" })} onClick={() => onAction?.("open-attachment", event)}>
                    <IconPaperclip className="size-4" aria-hidden /> {event.attachment.label}
                  </a>
                )}
              </>
            )}

            {event.kind === "class" && (
              <>
                <Button type="button" disabled={!absence || absence.used >= absence.max || futureClass} onClick={() => onRegisterAbsence(event)} className="px-4">
                  + Registrar falta
                </Button>
                <Button type="button" variant="outline" onClick={() => onEditSchedule?.(event)} className="px-4">
                  Editar horário
                </Button>
                {subject?.whatsappHref && (
                  <a href={subject.whatsappHref} target="_blank" rel="noreferrer" className={buttonVariants({ variant: "outline" })}>
                    <IconBrandWhatsapp className="size-4" aria-hidden /> Abrir WhatsApp da turma
                  </a>
                )}
              </>
            )}
          </div>
        </DialogContent>
      )}
    </Dialog>
  );
}
