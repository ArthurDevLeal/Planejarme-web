import { Dashboard } from "@/components/dashboard";
import { getTodayDashboardInitialData } from "@/lib/server/today-dashboard";

export default async function CalendarioPage() {
  const initial = await getTodayDashboardInitialData();
  return (
    <Dashboard.Tarefas.Calendario.Root {...initial}>
      <div className="flex h-full min-h-0 w-full flex-col gap-4">
        <Dashboard.Header
          headerTitle="Calendário unificado"
          message="Aulas, provas e entregas de trabalhos em uma única grade"
          Actions={<Dashboard.Tarefas.Calendario.Actions />}
        />
        <Dashboard.Tarefas.Calendario.Content />
      </div>
    </Dashboard.Tarefas.Calendario.Root>
  );
}
