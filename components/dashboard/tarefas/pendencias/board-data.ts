export type TaskPriority = "Urgente" | "Alta" | "Média" | "Baixa";
export type BoardColumnId = "todo" | "doing" | "done";
export type BoardStatus = "PENDING" | "IN_PROGRESS" | "COMPLETED";

export interface BoardTask {
  id: string;
  title: string;
  discipline: string;
  priority: TaskPriority;
  dueDate: string;
  dueState?: "late" | "today";
  attachments: number;
  completed: boolean;
  /** Ainda sem id do servidor: aparece na hora, mas só abre depois de sincronizar. */
  syncing: boolean;
}

export interface BoardColumn {
  id: BoardColumnId;
  title: string;
  status: BoardStatus;
  tasks: BoardTask[];
  lateCount: number;
  nextDue?: string;
}

export const BOARD_COLUMNS: Pick<BoardColumn, "id" | "title" | "status">[] = [
  { id: "todo", title: "A fazer", status: "PENDING" },
  { id: "doing", title: "Em andamento", status: "IN_PROGRESS" },
  { id: "done", title: "Concluídas", status: "COMPLETED" },
];

/** "OVERDUE" vem da API para tarefa pendente vencida, que segue em "A fazer". */
export function columnForStatus(status: string): BoardColumnId {
  if (status === "COMPLETED") return "done";
  return status === "IN_PROGRESS" ? "doing" : "todo";
}

const grain =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .16 0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E\")";

/** Papel e capa de cada coluna. As capas escurecem à esquerda, onde fica o texto branco. */
export const COLUMN_THEME: Record<BoardColumnId, { rim: string; paper: string; button: string; cover: string }> = {
  todo: {
    rim: "rgb(250 244 240 / 0.72)",
    paper: "#F6F0EC",
    button: "#E9DFD8",
    cover: `${grain}, radial-gradient(60% 130% at 8% 10%, #A52E35 0%, transparent 70%), radial-gradient(55% 120% at 48% 95%, #D9574C 0%, transparent 75%), radial-gradient(60% 130% at 95% 0%, #E9D5D0 0%, transparent 70%), linear-gradient(100deg, #B5413F, #E79A83)`,
  },
  doing: {
    rim: "rgb(247 242 228 / 0.72)",
    paper: "#F2ECDD",
    button: "#E4DAC3",
    cover: `${grain}, radial-gradient(60% 130% at 8% 10%, #8C5A1E 0%, transparent 70%), radial-gradient(55% 120% at 50% 90%, #C28A2E 0%, transparent 75%), radial-gradient(60% 130% at 96% 0%, #8FA86A 0%, transparent 70%), linear-gradient(100deg, #A06F24, #D9BD7A)`,
  },
  done: {
    rim: "rgb(234 243 243 / 0.72)",
    paper: "#E3EDED",
    button: "#CCDEDF",
    cover: `${grain}, radial-gradient(60% 130% at 8% 10%, #2C5F68 0%, transparent 70%), radial-gradient(55% 120% at 52% 90%, #4F8E8C 0%, transparent 75%), radial-gradient(60% 130% at 96% 0%, #C9B9A0 0%, transparent 70%), linear-gradient(100deg, #37707A, #A8CCC6)`,
  },
};
