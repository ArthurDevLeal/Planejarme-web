import type { Task } from "@/schemas/dashboard/task-schema";

export type TaskPriority = "Urgente" | "Alta" | "Média" | "Baixa";

export interface BoardTask {
  id: string;
  title: string;
  description?: string;
  discipline: string;
  priority: TaskPriority;
  dueDate: string;
  dueState?: "late" | "today";
  attachments?: number;
  assignees: string[];
  accent: "blue" | "violet" | "green" | "orange";
  raw?: Task;
}

export interface BoardColumn {
  id: string;
  title: string;
  tone: "blue" | "violet" | "orange" | "green";
  tasks: BoardTask[];
}

export const boardColumns: BoardColumn[] = [
  {
    id: "to-do",
    title: "A fazer",
    tone: "blue",
    tasks: [
      {
        id: "binary-tree",
        title: "Implementar árvore binária em C",
        description: "Finalizar as operações de busca e remoção.",
        discipline: "Algoritmos",
        priority: "Alta",
        dueDate: "Hoje, 23:59",
        dueState: "today",
        attachments: 1,
        assignees: ["AM", "LC"],
        accent: "blue",
      },
      {
        id: "history-reading",
        title: "Leitura: capítulo 4",
        discipline: "História da Arte",
        priority: "Média",
        dueDate: "Qui, 08 out",
        assignees: ["AM"],
        accent: "violet",
      },
      {
        id: "lab-report",
        title: "Relatório da prática de laboratório",
        description: "Incluir gráficos e discussão dos resultados.",
        discipline: "Química Orgânica",
        priority: "Baixa",
        dueDate: "Seg, 12 out",
        attachments: 2,
        assignees: ["LC", "JP"],
        accent: "green",
      },
      {
        id: "statistics-worksheet",
        title: "Exercícios de probabilidade",
        discipline: "Estatística",
        priority: "Urgente",
        dueDate: "Venceu ontem",
        dueState: "late",
        assignees: ["AM"],
        accent: "orange",
      },
    ],
  },
  {
    id: "in-progress",
    title: "Em andamento",
    tone: "violet",
    tasks: [
      {
        id: "research-paper",
        title: "Pesquisa sobre mudanças climáticas",
        description: "Organizar referências e escrever a introdução.",
        discipline: "Geografia",
        priority: "Alta",
        dueDate: "Sex, 09 out",
        attachments: 3,
        assignees: ["AM", "JP"],
        accent: "green",
      },
      {
        id: "calculus-list",
        title: "Lista de exercícios: integrais",
        discipline: "Cálculo II",
        priority: "Média",
        dueDate: "Sáb, 10 out",
        assignees: ["AM"],
        accent: "orange",
      },
    ],
  },
  {
    id: "review",
    title: "Em revisão",
    tone: "orange",
    tasks: [
      {
        id: "seminar-slides",
        title: "Slides do seminário de literatura",
        description: "Revisar citações antes de apresentar.",
        discipline: "Literatura Brasileira",
        priority: "Média",
        dueDate: "Amanhã, 14:00",
        dueState: "today",
        attachments: 1,
        assignees: ["LC", "JP"],
        accent: "violet",
      },
    ],
  },
  {
    id: "done",
    title: "Concluídas",
    tone: "green",
    tasks: [
      {
        id: "physics-summary",
        title: "Resumo: leis de Newton",
        discipline: "Física I",
        priority: "Baixa",
        dueDate: "Concluída ontem",
        attachments: 1,
        assignees: ["AM"],
        accent: "blue",
      },
      {
        id: "english-essay",
        title: "Redação sobre tecnologia",
        description: "Texto final entregue para revisão.",
        discipline: "Inglês",
        priority: "Baixa",
        dueDate: "Concluída 03 out",
        assignees: ["AM", "LC"],
        accent: "orange",
      },
    ],
  },
];
