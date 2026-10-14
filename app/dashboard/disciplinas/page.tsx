import { DisciplinesContent } from "@/components/dashboard/disciplinas/content";
import { getTodayDashboardInitialData } from "@/lib/server/today-dashboard";

export default async function DisciplinaPage() {
  return <DisciplinesContent {...await getTodayDashboardInitialData()} />;
}
