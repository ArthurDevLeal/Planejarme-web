"use client";

import { Dashboard } from "@/components/dashboard";
import { NewRecord } from "@/components/dashboard/new-record";
import { RecordIntegrationContext } from "@/components/dashboard/new-record/integration";
import {
  usePendenciasPage,
  type PendenciasPageInitialData,
} from "@/hooks/use-pendencias-page";

export function PendenciasContent(props: PendenciasPageInitialData) {
  const screen = usePendenciasPage(props);

  return (
    <div className="flex h-full min-h-0 w-full flex-col gap-4">
      <Dashboard.Header
        headerTitle="Minhas pendências"
        message="Gerencie entregas, trabalhos e prazos acadêmicos do semestre"
        Actions={
          <RecordIntegrationContext.Provider value={screen.recordIntegration}>
            <NewRecord.SingleFormDialog
              type="task"
              disciplines={screen.disciplineOptions}
              triggerLabel="Nova tarefa"
              title="Nova tarefa"
              description="Preencha os dados para adicionar uma tarefa."
              open={screen.newRecordOpen}
              onOpenChange={screen.setNewRecordOpen}
            />
          </RecordIntegrationContext.Provider>
        }
      />

      <Dashboard.Tarefas.Pendencias.Views
        search={{
          filters: screen.availableFilters,
          activeFilters: screen.activeFilters,
          onToggleFilter: screen.toggleFilter,
          onRemoveFilter: screen.removeFilterTag,
          search: screen.search,
          onSearchChange: screen.setSearch,
        }}
        board={{
          columns: screen.boardColumns,
          onAddTask: screen.openAddInColumn,
          onOpenTask: screen.openTask,
          onToggleTask: screen.toggleTask,
          onMoveTask: screen.moveTask,
        }}
        isLoading={screen.loading}
        error={screen.error}
      />

      <Dashboard.Tarefas.Pendencias.Drawer
        task={screen.openedTask}
        disciplines={screen.disciplineOptions}
        open={screen.drawerOpen}
        onOpenChange={screen.setDrawerOpen}
        onChange={screen.patchTask}
        onDelete={screen.openDelete}
      />

      <Dashboard.Tarefas.Pendencias.DeleteDialog
        task={screen.deletingTask}
        open={screen.deleteOpen}
        onOpenChange={screen.setDeleteOpen}
        onConfirm={screen.deleteTask}
      />
    </div>
  );
}
