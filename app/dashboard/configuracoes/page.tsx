import { Dashboard } from "@/components/dashboard";
import { getTodayDashboardInitialData } from "@/lib/server/today-dashboard";

export default async function ConfiguracoesPage() {
  const initial = await getTodayDashboardInitialData();

  return (
    <div className="flex h-full min-h-0 w-full flex-col gap-4">
      <Dashboard.Header
        headerTitle="Configurações"
        message="Conta, regras acadêmicas e o semestre em exibição"
      />
      <Dashboard.Configuracoes {...initial} />
    </div>
  );
}
