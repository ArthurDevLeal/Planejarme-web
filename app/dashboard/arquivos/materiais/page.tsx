import { Dashboard } from "@/components/dashboard";
import { NewRecord } from "@/components/dashboard/new-record";

const disciplines = [{ id: "algoritmos", name: "Algoritmos" }];
export default function PageMateriais() {
  return (
    <div className="flex flex-col h-full min-h-0 w-full gap-4">
      <Dashboard.Header
        headerTitle="Materiais da disciplina"
        message="TConsulte e gerencie todos os PDFs, slides e listas de exercícios salvos "
        Actions={
          <>
            <Dashboard.Arquivos.VisaoGeral.SearchDialog />
            <NewRecord.SingleFormDialog
              type="material"
              disciplines={disciplines}
              triggerLabel="Adicionar material"
              title="Adicionar material"
              description="Preencha os dados do material que deseja guardar."
            />
          </>
        }
      />

      <div className="flex flex-col gap-5">
        <Dashboard.Arquivos.VisaoGeral.Search filters={["Filtro 1", "Filtro 2", "Filtro 3"]} />
        <Dashboard.Arquivos.Documents />
        <Dashboard.Arquivos.Upload />
      </div>
    </div>
  );
}
