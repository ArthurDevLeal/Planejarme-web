import { Dashboard } from "@/components/dashboard";

export default function AdminAfiliadosPage() {
  return (
    <div className="flex h-full min-h-0 w-full flex-col gap-4">
      <Dashboard.Header headerTitle="Admin de afiliados" message="Afiliados, comissões e bloqueios" />
      <Dashboard.Afiliados.Admin />
    </div>
  );
}
