import { PendenciasContent } from "@/components/dashboard/tarefas/pendencias/content";
import { getTodayDashboardInitialData } from "@/lib/server/today-dashboard";

export default async function PendenciasPage() {
  return <PendenciasContent {...await getTodayDashboardInitialData()} />;
}
