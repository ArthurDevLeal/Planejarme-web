import { Dashboard } from "@/components/dashboard";

export default function StatisticsPage() {
  return (
    <Dashboard.Estatisticas.Root>
      <div className="flex h-full min-h-0 w-full flex-col gap-4">
        <Dashboard.Header
          headerTitle="Estatísticas & Desempenho Geral"
          message="Análise consolidada do rendimento acadêmico, frequência e entregas do semestre."
          Actions={<Dashboard.Estatisticas.Actions />}
        />
        <Dashboard.Estatisticas.Content />
      </div>
    </Dashboard.Estatisticas.Root>
  );
}
