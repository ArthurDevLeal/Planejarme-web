import { Dashboard } from "@/components/dashboard";
import { getTodayDashboardInitialData } from "@/lib/server/today-dashboard";

export default async function CalculadoraMediaPage({
  searchParams,
}: {
  searchParams: Promise<{ disciplineId?: string | string[] }>;
}) {
  const [initial, { disciplineId }] = await Promise.all([getTodayDashboardInitialData(), searchParams]);

  return (
    <Dashboard.CalculadoraMedia.Root
      {...initial}
      initialDisciplineId={typeof disciplineId === "string" ? disciplineId : undefined}
    >
      <div className="flex flex-col h-full min-h-0 w-full gap-4">
        <Dashboard.Header
          headerTitle="Calculadora de Média"
          message="Simule suas notas, calcule médias semestrais e veja quanto precisa para passar."
        />

        <div className="flex flex-col gap-5">
          <Dashboard.CalculadoraMedia.Search />

          <div className="card-grid gap-5 items-start">
            <Dashboard.CalculadoraMedia.Summary
              title="Média atual"
            />
            <Dashboard.CalculadoraMedia.Summary
              title="Nota na final"
            />
          </div>

          <div className="flex flex-col gap-5">
            <Dashboard.CalculadoraMedia.History />
            <Dashboard.CalculadoraMedia.FinalGrade />
          </div>
        </div>
      </div>
    </Dashboard.CalculadoraMedia.Root>
  );
}
