import { Dashboard } from "@/components/dashboard";
import { DisciplineCard, DisciplineSearch } from "@/components/dashboard/disciplinas";
import { Button } from "@/components/ui/button";
import { IconLibraryPlusFilled } from "@tabler/icons-react";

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
          <Button size="lg" className="h-12">
            <IconLibraryPlusFilled /> Nova disciplina
          </Button>
        }
      />

      <div className="flex flex-col gap-5">
        <DisciplineSearch filters={filters} />

        <div className="flex gap-5 items-center">
          <DisciplineCard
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
