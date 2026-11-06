import { PendenciasBoard } from "./board";
import { BoardColumnView } from "./board-column";
import { DeleteTaskDialog } from "./delete-task-dialog";
import { TaskDrawer } from "./task-drawer";

export type { BoardColumn, BoardTask, TaskPriority } from "./board-data";

export const Pendencias = {
  Board: PendenciasBoard,
  BoardColumn: BoardColumnView,
  Drawer: TaskDrawer,
  DeleteDialog: DeleteTaskDialog,
};
