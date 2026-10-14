import { PendenciasBoard } from "./board";
import { BoardColumnView } from "./board-column";
import { boardColumns } from "./board-data";
import { listSections } from "./list-data";
import { ListSection } from "./list-section";
import { ListTaskCard } from "./list-task-card";
import { PendenciasList } from "./list-view";
import { PendenciasViews } from "./pendencias-views";
import { TarefasSearch } from "./tarefas-search";
import { TaskCard } from "./task-card";

import { EditTaskDialog } from "./edit-task-dialog";
import { DeleteTaskDialog } from "./delete-task-dialog";

export type { BoardColumn, BoardTask, TaskPriority } from "./board-data";
export type { ListTask } from "./list-data";

export const Pendencias = {
  Search: TarefasSearch,
  Board: PendenciasBoard,
  BoardColumn: BoardColumnView,
  BoardColumns: boardColumns,
  List: PendenciasList,
  ListSections: listSections,
  ListSection,
  ListTaskCard,
  TaskCard,
  Views: PendenciasViews,
  EditDialog: EditTaskDialog,
  DeleteDialog: DeleteTaskDialog,
};
