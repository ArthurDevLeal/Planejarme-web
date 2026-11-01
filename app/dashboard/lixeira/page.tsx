import { Dashboard } from "@/components/dashboard";

export default function LixeiraPage() {
  return (
    <div className="flex h-full min-h-0 w-full flex-col gap-4">
      <Dashboard.Header headerTitle="Lixeira" message="Restaure ou apague de vez o que você excluiu" />
      <Dashboard.Lixeira.Content />
    </div>
  );
}
