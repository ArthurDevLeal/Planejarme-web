import { Dashboard } from "@/components/dashboard";

export default function CalculadoraMediaPage() {
  return (
    <div className="flex flex-col h-full min-h-0 w-full gap-4">
      <Dashboard.Header
        headerTitle="Minhas disciplinas"
        message="Visão geral do desempenho, faltas e links do seu semestre."
      />

      <div className="flex flex-col gap-5">
        <Dashboard.CalculadoraMedia.Search />

        <div className="card-grid gap-5 items-start">
          <Dashboard.CalculadoraMedia.Summary
            title="Média atual"
            score="8.5/10"
            description="Você precisa de"
            highlight="1.5 na p2 para passar"
          />
          <Dashboard.CalculadoraMedia.Summary
            title="Nota na final"
            score="2/10"
            description="Você não precisa se preocupar com a final."
          />
        </div>

        <div className="flex flex-col gap-5">
          <Dashboard.CalculadoraMedia.History />
          <Dashboard.CalculadoraMedia.FinalGrade />
        </div>
      </div>
    </div>
  );
}
