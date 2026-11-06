import { PendenciasBoard } from "./board";
import { BoardColumnView } from "./board-column";
import { DeleteTaskDialog } from "./delete-task-dialog";
import { PendenciasViews } from "./pendencias-views";
import { TarefasSearch } from "./tarefas-search";
import { TaskDrawer } from "./task-drawer";

export type { BoardColumn, BoardTask, TaskPriority } from "./board-data";

export const Pendencias = {
  Search: TarefasSearch,
  Board: PendenciasBoard,
  BoardColumn: BoardColumnView,
  Views: PendenciasViews,
  Drawer: TaskDrawer,
  DeleteDialog: DeleteTaskDialog,
};
