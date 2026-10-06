import { Dashboard } from "@/components/dashboard";
import { NewRecord } from "@/components/dashboard/new-record";

const disciplines = [{ id: "algoritmos", name: "Algoritmos" }];
export default function ArquivosVisaoGeral() {
  return (
    <div className="flex flex-col h-full min-h-0 w-full gap-4">
      <Dashboard.Header
        headerTitle="Central de arquivos & materiais"
        message="Todos os PDFs, links da turma e mídias do WhatsApp organizados em um só lugar"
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
        <div className="flex flex-wrap gap-5">
          <Dashboard.Arquivos.VisaoGeral.Inbox />
          <Dashboard.Arquivos.Upload />
        </div>

        <Dashboard.Arquivos.VisaoGeral.Search filters={["Filtro 1", "Filtro 2", "Filtro 3"]} />
        <Dashboard.Arquivos.VisaoGeral.ResourceLinks />
        <Dashboard.Arquivos.Documents />
      </div>
    </div>
  );
}
