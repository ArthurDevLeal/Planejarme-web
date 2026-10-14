import { Dashboard } from "@/components/dashboard";
import { NewRecord } from "@/components/dashboard/new-record";
import { getTodayDashboardInitialData } from "@/lib/server/today-dashboard";

export default async function AtalhosPage() {
  const initial = await getTodayDashboardInitialData();

  const activeSemesterId =
    initial.initialData?.semesters?.find((s) => s.isCurrent)?.id ??
    initial.initialData?.semesters?.[0]?.id;

  const disciplines = (initial.initialData?.disciplines ?? []).filter(
    (d) => !d.semesterId || !activeSemesterId || d.semesterId === activeSemesterId,
  );

  return (
    <Dashboard.Arquivos.VisaoGeral.Root {...initial}>
      <div className="flex h-full min-h-0 w-full flex-col gap-4">
        <Dashboard.Header
          headerTitle="Atalhos"
          message="Guarde os links que você mais usa e acesse-os rapidamente."
          Actions={
            <NewRecord.SingleFormDialog
              type="shortcut"
              disciplines={disciplines}
              triggerLabel="Adicionar atalho"
              title="Adicionar atalho"
              description="Informe um nome e o link que deseja guardar."
            />
          }
        />

        <div className="flex flex-col gap-5">
          <Dashboard.Arquivos.Shortcuts />
        </div>
      </div>
    </Dashboard.Arquivos.VisaoGeral.Root>
  );
}
