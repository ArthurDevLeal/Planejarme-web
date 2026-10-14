"use client";

import { Dashboard } from "@/components/dashboard";
import { NewRecord } from "@/components/dashboard/new-record";
import { RecordIntegrationContext } from "@/components/dashboard/new-record/integration";
import { useFaltasPage, type FaltasPageInitialData } from "@/hooks/use-faltas-page";

export function FaltasContent(props: FaltasPageInitialData) {
  const screen = useFaltasPage(props);

  return (
    <div className="flex flex-col h-full min-h-0 w-full gap-4">
      <Dashboard.Header
        headerTitle="Registro de faltas"
        message="Monitore sua frequência por disciplina e evite o risco de reprovação no semestre"
        Actions={
          <RecordIntegrationContext.Provider value={screen.recordIntegration}>
            <NewRecord.SingleFormDialog
              type="absence"
              disciplines={screen.disciplineOptions}
              triggerLabel="Registrar falta"
              title="Registrar falta"
              description="Selecione a disciplina e a data da falta."
            />
          </RecordIntegrationContext.Provider>
        }
      />

      <div className="flex flex-col gap-5">
        <Dashboard.Faltas.Summary
          normalCount={screen.summaryCounts.normal}
          attentionCount={screen.summaryCounts.attention}
          criticalCount={screen.summaryCounts.critical}
          isLoading={screen.loading}
          error={screen.error}
        />

        <div className="card-grid gap-5">
          {screen.cards.map((card) => (
            <Dashboard.Faltas.Card
              key={card.discipline.id}
              {...card}
              isLoading={screen.loading}
              error={screen.error}
            />
          ))}
        </div>

        {!screen.loading && !screen.cards.length && (
          <p className="text-sm text-muted-foreground">
            Nenhuma disciplina cadastrada para acompanhamento de faltas.
          </p>
        )}
      </div>
    </div>
  );
}
