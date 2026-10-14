import { FaltasContent } from "@/components/dashboard/faltas/content";
import { getTodayDashboardInitialData } from "@/lib/server/today-dashboard";

export default async function FaltasPage() {
  return <FaltasContent {...await getTodayDashboardInitialData()} />;
}
