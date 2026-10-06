import { Dashboard } from "@/components/dashboard";
import { NewRecord } from "@/components/dashboard/new-record/index";

const filters = ["Algoritmos", "Alta prioridade", "Esta semana"];

export default function PendenciasPage() {
  return (
    <div className="flex h-full min-h-0 w-full flex-col gap-4">
      <Dashboard.Header
        headerTitle="Minhas pendências"
        message="Gerencie entregas, trabalhos e prazos acadêmicos do semestre"
        Actions={
          <NewRecord.SingleFormDialog
            type="task"
            disciplines={[]}
            triggerLabel="Nova tarefa"
            title="Nova tarefa"
            description="Preencha os dados para adicionar uma tarefa."
          />
        }
      />

      <div className="flex min-h-0 flex-col gap-5">
        <Dashboard.Tarefas.Pendencias.Views filters={filters} />
      </div>
    </div>
  );
}
