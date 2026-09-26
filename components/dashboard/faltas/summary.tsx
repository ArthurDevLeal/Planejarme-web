import { IconAlertOctagon, IconAlertTriangleFilled, IconChecks } from "@tabler/icons-react";
import { SummaryCard } from "./summary-card";

export function FaltasSummary() {
  return (
    <div className="flex flex-wrap items-center gap-5">
      <SummaryCard
        count={4}
        label="disciplinas"
        status="Frequência em dia"
        icon={IconChecks}
        iconClassName="bg-affirmative/30 text-affirmative"
        statusClassName="text-affirmative"
      />
      <SummaryCard
        count={4}
        label="disciplinas"
        status="Frequência em atenção"
        icon={IconAlertTriangleFilled}
        iconClassName="bg-orange-400/30 text-orange-400"
        statusClassName="text-orange-400"
      />
      <SummaryCard
        count={4}
        label="disciplinas"
        status="Frequência em risco"
        icon={IconAlertOctagon}
        iconClassName="bg-destructive/30 text-destructive"
        statusClassName="text-destructive"
      />
    </div>
  );
}
