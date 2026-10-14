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

      <div className="flex min-h-0 flex-col gap-5">
        <Dashboard.Tarefas.Pendencias.Views
          filters={screen.availableFilters}
          activeFilters={screen.activeFilters}
          onToggleFilter={screen.toggleFilter}
          onRemoveFilter={screen.removeFilterTag}
          search={screen.search}
          onSearchChange={screen.setSearch}
          view={screen.view}
          onViewChange={screen.setView}
          sections={screen.listSections}
          columns={screen.boardColumns}
          onToggleTask={screen.toggleTask}
          onEditTask={screen.openEdit}
          onDeleteTask={screen.openDelete}
          onAddTaskInColumn={screen.openAddInColumn}
          isLoading={screen.loading}
          error={screen.error}
        />
      </div>

      <Dashboard.Tarefas.Pendencias.EditDialog
        task={screen.editingTask}
        disciplines={screen.disciplineOptions}
        open={screen.editOpen}
        onOpenChange={screen.setEditOpen}
        onSave={screen.updateTask}
        isSaving={screen.isSaving}
      />

      <Dashboard.Tarefas.Pendencias.DeleteDialog
        task={screen.deletingTask}
        open={screen.deleteOpen}
        onOpenChange={screen.setDeleteOpen}
        onConfirm={screen.deleteTask}
        isDeleting={screen.isDeleting}
      />
    </div>
  );
}
