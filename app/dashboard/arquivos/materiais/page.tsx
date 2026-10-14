import { Dashboard } from "@/components/dashboard";
import { getTodayDashboardInitialData } from "@/lib/server/today-dashboard";

export default async function PageMateriais() {
  const initial = await getTodayDashboardInitialData();

  return (
    <Dashboard.Arquivos.VisaoGeral.Root {...initial}>
      <div className="flex flex-col h-full min-h-0 w-full gap-4">
        <Dashboard.Header
          headerTitle="Materiais da disciplina"
          message="Consulte e gerencie todos os PDFs, slides e listas de exercícios salvos"
          Actions={<Dashboard.Arquivos.VisaoGeral.Actions />}
        />

        <div className="flex flex-col gap-5">
          <Dashboard.Arquivos.VisaoGeral.Search />
          <Dashboard.Arquivos.Documents />
          <Dashboard.Arquivos.Upload />
        </div>
      </div>
    </Dashboard.Arquivos.VisaoGeral.Root>
  );
}
