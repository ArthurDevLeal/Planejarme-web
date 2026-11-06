import { Dashboard } from "@/components/dashboard";
import { AddShortcutAction } from "@/components/dashboard/arquivos/add-shortcut-action";

export default function AtalhosPage() {
  return (
    <Dashboard.Arquivos.VisaoGeral.Root>
      <div className="flex h-full min-h-0 w-full flex-col gap-4">
        <Dashboard.Header
          headerTitle="Atalhos"
          message="Guarde os links que você mais usa e acesse-os rapidamente."
          Actions={<AddShortcutAction />}
        />

        <div className="flex flex-col gap-5">
          <Dashboard.Arquivos.Shortcuts />
        </div>
      </div>
    </Dashboard.Arquivos.VisaoGeral.Root>
  );
}
