import { Dashboard } from "@/components/dashboard";
import { NewRecord } from "@/components/dashboard/new-record";

export default function AtalhosPage() {
  return (
    <div className="flex h-full min-h-0 w-full flex-col gap-4">
      <Dashboard.Header
        headerTitle="Atalhos"
        message="Guarde os links que você mais usa e acesse-os rapidamente."
        Actions={
          <NewRecord.SingleFormDialog
            type="shortcut"
            disciplines={[]}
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
  );
}
