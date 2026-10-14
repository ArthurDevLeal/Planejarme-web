import { TodayContent } from "@/components/dashboard/visao-hoje/content";
import { getTodayDashboardInitialData } from "@/lib/server/today-dashboard";

export default async function DashboardPage() {
  return <TodayContent {...await getTodayDashboardInitialData()} />;
}
