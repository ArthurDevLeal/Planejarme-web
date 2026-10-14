import type { CalendarEvent, SubjectMeta } from "./types";
import { addDays, toKey } from "./utils";

export const SUBJECTS: SubjectMeta[] = [
  { id: "algoritmos", name: "Algoritmos", whatsappHref: "#" },
  { id: "calculo", name: "Cálculo I", whatsappHref: "#" },
  { id: "fisica", name: "Física", whatsappHref: "#" },
  { id: "quimica", name: "Química", whatsappHref: "#" },
];

export const INITIAL_ABSENCES = {
  Algoritmos: { used: 2, max: 15 },
  "Cálculo I": { used: 1, max: 15 },
  Física: { used: 9, max: 15 },
  Química: { used: 14, max: 15 },
};

const CLASS_SLOTS = [
  { subject: "Algoritmos", weekdays: [1, 3], time: "08:00", room: "Sala 204", professor: "Profa. Marina" },
  { subject: "Física", weekdays: [2, 4], time: "10:00", room: "Bloco B", professor: "Prof. Carlos" },
  { subject: "Cálculo I", weekdays: [5], time: "08:00", room: "Sala 102", professor: "Prof. Roberto" },
  { subject: "Química", weekdays: [3], time: "14:00", room: "Lab. 3", professor: "Profa. Helena" },
];

function buildClasses(): CalendarEvent[] {
  const events: CalendarEvent[] = [];
  for (let d = new Date(2026, 7, 1); d < new Date(2026, 11, 1); d = addDays(d, 1)) {
    for (const slot of CLASS_SLOTS) {
      if (!slot.weekdays.includes(d.getDay())) continue;
      const date = toKey(d);
      events.push({
        id: `class-${slot.subject}-${date}`,
        kind: "class",
        title: slot.subject,
        subject: slot.subject,
        date,
        time: slot.time,
        room: slot.room,
        professor: slot.professor,
      });
    }
  }
  return events;
}

const EVALUATIONS: CalendarEvent[] = [
  {
    id: "eval-p1-calc",
    kind: "evaluation",
    title: "P1 Cálculo I",
    subject: "Cálculo I",
    date: "2026-09-22",
    time: "14:00",
    room: "Sala 102",
    professor: "Prof. Roberto",
    content: "Derivadas e limites",
    weight: 3,
    grade: null,
    targetAverage: 7,
  },
  {
    id: "eval-p2-alg",
    kind: "evaluation",
    title: "P2 Algoritmos",
    subject: "Algoritmos",
    date: "2026-09-28",
    time: "08:00",
    room: "Sala 204",
    professor: "Profa. Marina",
    content: "Árvores e grafos",
    weight: 4,
    grade: null,
    targetAverage: 7,
  },
];

const TASKS: CalendarEvent[] = [
  {
    id: "t1",
    kind: "task",
    title: "Árvore binária",
    subject: "Algoritmos",
    date: "2026-09-16",
    time: "23:59",
    status: "late",
    priority: "Alta",
  },
  {
    id: "t2",
    kind: "task",
    title: "Resumo Cap. 3",
    subject: "Física",
    date: "2026-09-17",
    time: "18:00",
    status: "late",
    priority: "Média",
  },
  {
    id: "t3",
    kind: "task",
    title: "Relatório",
    subject: "Química",
    date: "2026-09-18",
    time: "23:59",
    status: "pending",
    priority: "Alta",
    attachment: { label: "Relatorio_Quimica.pdf", href: "#" },
  },
  {
    id: "t4",
    kind: "task",
    title: "Exercícios",
    subject: "Cálculo I",
    date: "2026-09-21",
    time: "14:00",
    status: "pending",
    priority: "Média",
  },
  {
    id: "t5",
    kind: "task",
    title: "Ler capítulo 5",
    subject: "Física",
    date: "2026-09-23",
    time: "23:59",
    status: "pending",
    priority: "Baixa",
  },
  {
    id: "t6",
    kind: "task",
    title: "Lista 3",
    subject: "Cálculo I",
    date: "2026-09-25",
    time: "12:00",
    status: "done",
    priority: "Média",
  },
  {
    id: "t7",
    kind: "task",
    title: "Resumo Cap. 4",
    subject: "Química",
    date: "2026-09-29",
    time: "23:59",
    status: "pending",
    priority: "Baixa",
  },
];

export const MOCK_EVENTS: CalendarEvent[] = [...buildClasses(), ...EVALUATIONS, ...TASKS];
