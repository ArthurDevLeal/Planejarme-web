"use client";
import { Dashboard } from "@/components/dashboard";
import { NewRecord } from "@/components/dashboard/new-record";
import { RecordIntegrationContext } from "@/components/dashboard/new-record/integration";
import { useDisciplinesPage } from "@/hooks/use-disciplines-page";
import { DisciplineAbsenceCalendar } from "./absence-calendar";

export function DisciplinesContent() {
  const screen = useDisciplinesPage();
  return <div className="flex flex-col h-full min-h-0 w-full gap-4"><Dashboard.Header headerTitle="Minhas disciplinas" message="Visão geral do desempenho, faltas e links do seu semestre." Actions={<RecordIntegrationContext.Provider value={screen.recordIntegration}><NewRecord.SingleFormDialog type="discipline" disciplines={screen.disciplines.map((item) => ({ id: item.id, name: item.name }))} triggerLabel="Nova disciplina" title="Nova disciplina" description="Preencha os dados para adicionar uma disciplina." /></RecordIntegrationContext.Provider>} /><div className="flex flex-col gap-5"><Dashboard.Disciplina.Search filters={[]} value={screen.search} onChange={screen.setSearch} /><div className="card-grid gap-5 items-start">{screen.cards.map((card) => <Dashboard.Disciplina.Card key={card.discipline.id} {...card} href={card.discipline.id.startsWith("pending-") ? undefined : `/dashboard/disciplinas/${card.discipline.id}`} onRegisterAbsence={() => screen.openAbsence(card.discipline)} error={screen.error} isLoading={screen.loading} />)}</div>{!screen.loading && !screen.cards.length && <p className="text-sm text-muted-foreground">Nenhuma disciplina encontrada.</p>}</div>{screen.selectedDiscipline && <DisciplineAbsenceCalendar discipline={screen.selectedDiscipline} open={screen.absenceOpen} onOpenChange={screen.setAbsenceOpen} onRegister={screen.performAttendance} saving={screen.pendingKeys.size > 0} />}</div>;
}
