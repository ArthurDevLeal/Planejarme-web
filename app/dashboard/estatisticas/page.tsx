import { Dashboard } from "@/components/dashboard";
import { getTodayDashboardInitialData } from "@/lib/server/today-dashboard";

export default async function StatisticsPage() {
  const initial = await getTodayDashboardInitialData();

  return (
    <Dashboard.Estatisticas.Root {...initial}>
      <div className="flex h-full min-h-0 w-full flex-col gap-4">
        <Dashboard.Header
          headerTitle="Estatísticas & Desempenho Geral"
          message="Análise consolidada do rendimento acadêmico, frequência e entregas do semestre."
          Actions={<Dashboard.Estatisticas.Actions />}
        />
        <Dashboard.Estatisticas.Content />
      </div>
    </Dashboard.Estatisticas.Root>
  );
}
