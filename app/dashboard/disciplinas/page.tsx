import { Dashboard } from "@/components/dashboard";
import { NewRecord } from "@/components/dashboard/new-record/index";

const filters = [
  "Nome do filtro escolhido",
  "Nome do filtro escolhido",
  "Nome do filtro escolhido",
  "Nome do filtro escolhido",
];

export default function DisciplinaPage() {
  return (
    <div className="flex flex-col h-full min-h-0 w-full gap-4">
      <Dashboard.Header
        headerTitle="Minhas disciplinas"
        message="Visão geral do desempenho, faltas e links do seu semestre."
        Actions={
          <NewRecord.SingleFormDialog
            type="discipline"
            disciplines={[]}
            triggerLabel="Nova disciplina"
            title="Nova disciplina"
            description="Preencha os dados para adicionar uma disciplina."
          />
        }
      />

      <div className="flex flex-col gap-5">
        <Dashboard.Disciplina.Search filters={filters} />

        <div className="card-grid gap-5 items-start">
          <Dashboard.Disciplina.Card
            name="Algoritmos"
            teacher="Prof. Roberto"
            room="204"
            schedule="Seg/Qua 08:00"
            average="2/15"
            result="Reprovado"
            attendanceProgress={60}
            linksCount={4}
            completedItemsCount={4}
          />
        </div>
      </div>
    </div>
  );
}
