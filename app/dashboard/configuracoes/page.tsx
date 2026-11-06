import { Dashboard } from "@/components/dashboard";

export default function ConfiguracoesPage() {
  return (
    <div className="flex h-full min-h-0 w-full flex-col gap-4">
      <Dashboard.Header
        headerTitle="Configurações"
        message="Conta, regras acadêmicas e o semestre em exibição"
      />
      <Dashboard.Configuracoes />
    </div>
  );
}
