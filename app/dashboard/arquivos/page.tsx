import { Suspense } from "react";
import { Dashboard } from "@/components/dashboard";
import { getTodayDashboardInitialData } from "@/lib/server/today-dashboard";

export default async function MeusArquivosPage() {
  const initial = await getTodayDashboardInitialData();

  return (
    <Dashboard.Arquivos.VisaoGeral.Root {...initial}>
      {/* useSearchParams precisa de Suspense para o build estático. */}
      <Suspense>
        <Dashboard.Arquivos.MeusArquivos />
      </Suspense>
    </Dashboard.Arquivos.VisaoGeral.Root>
  );
}
