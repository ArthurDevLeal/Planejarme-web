import type { Task } from "@/schemas/dashboard/task-schema";
import type { TaskPriority } from "./board-data";

export interface ListTask {
  id: string;
  title: string;
  discipline: string;
  priority: TaskPriority;
  dueDate: string;
  attachmentCount?: number;
  state: "overdue" | "upcoming" | "completed";
  raw?: Task;
}

export const listSections: {
  id: ListTask["state"];
  title: string;
  tasks: ListTask[];
}[] = [
  {
    id: "overdue",
    title: "Em atraso",
    tasks: [
      {
        id: "list-binary-tree",
        title: "Implementar árvore binária em C",
        discipline: "Algoritmos",
        priority: "Alta",
        dueDate: "Venceu há 2 dias · 16 set, 23:59",
        attachmentCount: 1,
        state: "overdue",
      },
      {
        id: "list-statistics",
        title: "Exercícios de probabilidade",
        discipline: "Estatística",
        priority: "Urgente",
        dueDate: "Venceu ontem · 23:59",
        state: "overdue",
      },
    ],
  },
  {
    id: "upcoming",
    title: "Vence hoje e esta semana",
    tasks: [
      {
        id: "list-lab-report",
        title: "Relatório da prática de laboratório",
        discipline: "Química Orgânica",
        priority: "Alta",
        dueDate: "Hoje · 23:59",
        attachmentCount: 2,
        state: "upcoming",
      },
      {
        id: "list-history-reading",
        title: "Leitura: capítulo 4",
        discipline: "História da Arte",
        priority: "Média",
        dueDate: "Qui, 08 out · 18:00",
        state: "upcoming",
      },
      {
        id: "list-calculus",
        title: "Lista de exercícios: integrais",
        discipline: "Cálculo II",
        priority: "Baixa",
        dueDate: "Sáb, 10 out · 23:59",
        state: "upcoming",
      },
    ],
  },
  {
    id: "completed",
    title: "Concluídas recentemente",
    tasks: [
      {
        id: "list-physics",
        title: "Resumo: leis de Newton",
        discipline: "Física I",
        priority: "Baixa",
        dueDate: "Concluída ontem",
        attachmentCount: 1,
        state: "completed",
      },
      {
        id: "list-english",
        title: "Redação sobre tecnologia",
        discipline: "Inglês",
        priority: "Média",
        dueDate: "Concluída em 03 out",
        state: "completed",
      },
    ],
  },
];
