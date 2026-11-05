import { Dashboard } from "@/components/dashboard";
import { getTodayDashboardInitialData } from "@/lib/server/today-dashboard";

export default async function CompartilhadosPage() {
  const initial = await getTodayDashboardInitialData();

  return (
    <Dashboard.Arquivos.VisaoGeral.Root {...initial}>
      <Dashboard.Arquivos.SharesContent />
    </Dashboard.Arquivos.VisaoGeral.Root>
  );
}
