import { Dashboard } from "@/components/dashboard";

export function PendenciasList() {
  return (
    <div className="flex flex-col gap-5" aria-label="Lista de pendências">
      {Dashboard.Tarefas.Pendencias.ListSections.map((section) => (
        <Dashboard.Tarefas.Pendencias.ListSection key={section.id} {...section} />
      ))}
    </div>
  );
}
