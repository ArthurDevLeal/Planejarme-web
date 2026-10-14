import {
  IconCalendarPlus,
  IconFilesFilled,
  IconLink,
  IconListCheckFilled,
  IconNotes,
  IconSchoolFilled,
  IconCalendarEvent,
  IconClock
} from "@tabler/icons-react";

export const records = [
  { id: "task", label: "Tarefa", Icon: IconListCheckFilled, submitLabel: "Criar nova tarefa" },
  { id: "evaluation", label: "Nota", Icon: IconNotes, submitLabel: "Lançar sua nota" },
  { id: "discipline", label: "Disciplina", Icon: IconSchoolFilled, submitLabel: "Adicionar disciplina" },
  { id: "material", label: "Material", Icon: IconFilesFilled, submitLabel: "Adicionar material" },
] as const;

export type RecordType = (typeof records)[number]["id"];

/** Tipos disponíveis nos diálogos de formulário único, sem adicioná-los ao seletor principal. */
export const singleRecordDetails = {
  task: records[0],
  evaluation: records[1],
  discipline: records[2],
  material: records[3],
  absence: { id: "absence", label: "Falta", Icon: IconCalendarPlus, submitLabel: "Registrar falta" },
  shortcut: { id: "shortcut", label: "Atalho", Icon: IconLink, submitLabel: "Adicionar atalho" },
  calendar: { id: "calendar", label: "Evento", Icon: IconCalendarEvent, submitLabel: "Adicionar ao calendário" },
  schedule: { id: "schedule", label: "Horário da aula", Icon: IconClock, submitLabel: "Salvar horário" },
} as const;

export type SingleRecordType = keyof typeof singleRecordDetails;

/** Transição compartilhada pelas animações de layout (card -> painel). */
export const spring = { type: "spring", bounce: 0.15, duration: 0.5 } as const;

export const labelClass = "px-1 text-sm font-medium text-primary-foreground";
export const pillClass =
  "h-12 rounded-full border-none bg-primary-foreground/70 px-5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:ring-1";
