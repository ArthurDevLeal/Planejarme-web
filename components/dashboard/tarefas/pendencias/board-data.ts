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

export function columnForStatus(status: string): BoardColumnId {
  if (status === "COMPLETED") return "done";
  return status === "IN_PROGRESS" ? "doing" : "todo";
}
