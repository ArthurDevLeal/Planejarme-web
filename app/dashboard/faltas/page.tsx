import { Dashboard } from "@/components/dashboard";
import { NewRecord } from "@/components/dashboard/new-record";

const disciplines = [{ id: "algoritmos", name: "Algoritmos" }];

export default function FaltasPage() {
  return (
    <div className="flex flex-col h-full min-h-0 w-full gap-4">
      <Dashboard.Header
        headerTitle="Registro de faltas"
        message="Monitore sua frequência por disciplina e evite o risco de reprovação no semestre"
        Actions={
          <NewRecord.SingleFormDialog
            type="absence"
            disciplines={disciplines}
            triggerLabel="Registrar falta"
            title="Registrar falta"
            description="Selecione a disciplina e a data da falta."
          />
        }
      />

      <div className="flex flex-col gap-5">
        <Dashboard.Faltas.Summary />

        <div className="flex flex-wrap gap-5">
          <Dashboard.Faltas.Card
            name="Algoritmos"
            teacher="Prof. Roberto"
            room="204"
            schedule="Seg/Qua 08:00"
            absences={14}
            absenceLimit={15}
            totalHours={60}
            absenceProgress={2}
            registerAction={
              <NewRecord.SingleFormDialog
                type="absence"
                disciplines={disciplines}
                triggerLabel="Registrar falta"
                triggerClassName="flex-1"
                title="Registrar falta"
                description="Selecione a disciplina e a data da falta."
              />
            }
          />
        </div>
      </div>
    </div>
  );
}
