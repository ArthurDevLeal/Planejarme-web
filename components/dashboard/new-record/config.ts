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
  { id: "task", label: "Tarefa", description: "Um trabalho, lista ou leitura com prazo.", Icon: IconListCheckFilled, submitLabel: "Criar nova tarefa" },
  { id: "evaluation", label: "Nota", description: "A nota de uma prova ou trabalho já corrigido.", Icon: IconNotes, submitLabel: "Lançar sua nota" },
  { id: "discipline", label: "Disciplina", description: "Uma matéria do semestre, com dias e horários.", Icon: IconSchoolFilled, submitLabel: "Adicionar disciplina" },
  { id: "material", label: "Material", description: "Um arquivo ou link de uma disciplina.", Icon: IconFilesFilled, submitLabel: "Adicionar material" },
] as const;

export type RecordType = (typeof records)[number]["id"];

export const singleRecordDetails = {
  task: records[0],
  evaluation: records[1],
  discipline: records[2],
  material: records[3],
  absence: { id: "absence", label: "Falta", description: "Uma aula em que você não esteve.", Icon: IconCalendarPlus, submitLabel: "Registrar falta" },
  shortcut: { id: "shortcut", label: "Atalho", description: "Um link que você abre sempre.", Icon: IconLink, submitLabel: "Adicionar atalho" },
  calendar: { id: "calendar", label: "Evento", description: "Uma prova, tarefa ou aula no calendário.", Icon: IconCalendarEvent, submitLabel: "Adicionar ao calendário" },
  schedule: { id: "schedule", label: "Horário da aula", description: "Dia e hora em que a aula acontece.", Icon: IconClock, submitLabel: "Salvar horário" },
} as const;

export type SingleRecordType = keyof typeof singleRecordDetails;

export const spring = { type: "spring", bounce: 0.15, duration: 0.5 } as const;

/** Entrada das seções do formulário: sobem em sequência curta, uma após a outra. */
export const sectionReveal = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.28, ease: [0.16, 1, 0.3, 1] } },
} as const;

export const labelClass = "px-1 text-sm font-medium text-foreground";
// O campo usa o visual padrão do Input (fundo de vidro, anel fino, foco azul); aqui só o que é do modal.
export const pillClass = "h-12 w-full rounded-full px-5 text-sm";
