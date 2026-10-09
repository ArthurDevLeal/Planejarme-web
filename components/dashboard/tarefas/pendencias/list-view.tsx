import type { AsyncCardProps } from "../../card-state";
import { Dashboard } from "@/components/dashboard";

export function PendenciasList(state: AsyncCardProps) {
  return (
    <div className="flex flex-col gap-5" aria-label="Lista de pendências">
      {Dashboard.Tarefas.Pendencias.ListSections.map((section) => (
        <Dashboard.Tarefas.Pendencias.ListSection
          {...state}
          key={section.id}
          {...section}
        />
      ))}
    </div>
  );
}
