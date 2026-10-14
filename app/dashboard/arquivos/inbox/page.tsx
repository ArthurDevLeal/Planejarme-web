import { Dashboard } from "@/components/dashboard";
import { getTodayDashboardInitialData } from "@/lib/server/today-dashboard";

export default async function InboxPage() {
  const initial = await getTodayDashboardInitialData();

  return (
    <Dashboard.Arquivos.VisaoGeral.Root {...initial}>
      <Dashboard.Arquivos.Inbox.Content />
    </Dashboard.Arquivos.VisaoGeral.Root>
  );
}
