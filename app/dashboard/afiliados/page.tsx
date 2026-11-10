import { Dashboard } from "@/components/dashboard";

export default function AfiliadosPage() {
  return (
    <div className="flex h-full min-h-0 w-full flex-col gap-4">
      <Dashboard.Header headerTitle="Afiliados" message="Seu link de indicação, quem entrou por ele e as comissões" />
      <Dashboard.Afiliados.Content />
    </div>
  );
}
