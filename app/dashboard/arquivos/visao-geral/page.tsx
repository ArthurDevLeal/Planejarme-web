import { Dashboard } from "@/components/dashboard";
import { getTodayDashboardInitialData } from "@/lib/server/today-dashboard";

export default async function ArquivosVisaoGeral() {
  const initial = await getTodayDashboardInitialData();

  return (
    <Dashboard.Arquivos.VisaoGeral.Root {...initial}>
      <div className="flex flex-col h-full min-h-0 w-full gap-4">
        <Dashboard.Header
          headerTitle="Central de arquivos & materiais"
          message="Todos os PDFs, links da turma e mídias do WhatsApp organizados em um só lugar"
          Actions={<Dashboard.Arquivos.VisaoGeral.Actions />}
        />

        <div className="flex flex-col gap-5">
          <div className="card-grid gap-5">
            <Dashboard.Arquivos.VisaoGeral.Inbox />
            <Dashboard.Arquivos.Upload />
          </div>

          <Dashboard.Arquivos.VisaoGeral.Search />
          <Dashboard.Arquivos.VisaoGeral.ResourceLinks />
          <Dashboard.Arquivos.Documents />
        </div>
      </div>
    </Dashboard.Arquivos.VisaoGeral.Root>
  );
}
