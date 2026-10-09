import type { AsyncCardProps } from "../card-state";
import {
  IconAlertOctagon,
  IconAlertTriangleFilled,
  IconChecks,
} from "@tabler/icons-react";
import { SummaryCard } from "./summary-card";

export function FaltasSummary(state: AsyncCardProps) {
  return (
    <div className="card-grid gap-5">
      <SummaryCard
        {...state}
        count={4}
        label="disciplinas"
        status="Frequência em dia"
        icon={IconChecks}
        iconClassName="bg-affirmative/30 text-affirmative"
        statusClassName="text-affirmative"
      />
      <SummaryCard
        {...state}
        count={4}
        label="disciplinas"
        status="Frequência em atenção"
        icon={IconAlertTriangleFilled}
        iconClassName="bg-orange-400/30 text-orange-400"
        statusClassName="text-orange-400"
      />
      <SummaryCard
        {...state}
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
