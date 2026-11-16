import type { ReactNode } from "react";
import { IconAlertCircleFilled, IconAlertTriangleFilled, IconCircleCheckFilled, IconCircleDashed, IconScale } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import type { DisciplineStatusPayload } from "@/lib/approval";
import { cn } from "@/lib/utils";
import { absencesLeftLabel, gradeBR, TONE_TEXT, VERDICT_LABEL, verdictTone } from "@/lib/verdict";
import type { Evaluation } from "@/schemas/dashboard/evaluation-schema";

const ICONS = { ok: IconCircleCheckFilled, todo: IconAlertTriangleFilled, alert: IconAlertCircleFilled, none: IconCircleDashed };
const day = (iso: string) => new Date(`${iso.slice(0, 10)}T12:00:00Z`).toLocaleDateString("pt-BR", { day: "numeric", month: "short", timeZone: "America/Sao_Paulo" });

export function SituationWell({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1 rounded-[22px] bg-foreground/[0.035] p-4", className)}>
      <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
      <dd className="min-w-0">{children}</dd>
    </div>
  );
}

/** As duas respostas que a promessa do produto faz: quantas faltas ainda cabem e quanto falta de nota. */
export function SituationPair({ status }: { status: DisciplineStatusPayload }) {
  const left = absencesLeftLabel(status);
  const next = status.neededOnNext;
  return (
    <>
      <SituationWell label="Pode faltar mais">
        <p className={cn("text-2xl font-bold tracking-tight tabular-nums", status.absenceVerdict === "SAFE" ? "text-foreground" : TONE_TEXT[verdictTone(status.absenceVerdict)])}>
          {left.value} <span className="text-sm font-medium text-muted-foreground">{left.unit}</span>
        </p>
      </SituationWell>
      {next ? (
        <SituationWell label={`Precisa na ${next.title}`}>
          <p className="text-2xl font-bold tracking-tight tabular-nums text-foreground">
            {next.needed > 10 ? "> 10" : gradeBR(next.needed)} <span className="text-sm font-medium text-muted-foreground">{day(next.date)}</span>
          </p>
        </SituationWell>
      ) : status.verdict === "FINAL" && status.neededOnFinal !== null ? (
        <SituationWell label="Precisa na final">
          <p className="text-2xl font-bold tracking-tight tabular-nums text-foreground">{gradeBR(status.neededOnFinal)}</p>
        </SituationWell>
      ) : (
        <SituationWell label="Média atual">
          <p className={cn("text-2xl font-bold tracking-tight tabular-nums", status.average === null ? "text-muted-foreground" : "text-foreground")}>
            {status.average === null ? "Sem notas" : gradeBR(status.finalAverage ?? status.average)}
          </p>
        </SituationWell>
      )}
    </>
  );
}

export function SituationLine({ status, className }: { status: DisciplineStatusPayload; className?: string }) {
  const tone = verdictTone(status.verdict);
  const Icon = ICONS[tone];
  return (
    <p className={cn("flex min-w-0 items-start gap-2 text-sm", className)}>
      <Icon aria-hidden className={cn("mt-px size-5 shrink-0", TONE_TEXT[tone])} />
      <span className="min-w-0">
        <span className={cn("font-semibold", TONE_TEXT[tone])}>{VERDICT_LABEL[status.verdict]}.</span>{" "}
        <span className="text-foreground">{status.reason}</span>
      </span>
    </p>
  );
}

/** Mostra a conta: confiança vem de ver de onde o número saiu. */
export function HowWeGotHere({ status, evaluations }: { status: DisciplineStatusPayload; evaluations: Evaluation[] }) {
  const weighted = status.rule.gradingSystem === "WEIGHTED";
  return (
    <details className="group rounded-[22px] bg-foreground/[0.035] px-4 py-3 [&_summary::-webkit-details-marker]:hidden">
      <summary className="flex min-h-11 cursor-pointer items-center text-sm font-semibold text-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 rounded-xl">
        Como chegamos nisso
      </summary>
      <div className="flex flex-col gap-3 pb-2 pt-1 text-sm">
        <p className="text-muted-foreground">{status.ruleText}</p>
        {evaluations.length > 0 && (
          <table className="w-full text-left tabular-nums">
            <thead className="text-xs text-muted-foreground">
              <tr><th className="py-1 font-medium">Avaliação</th>{weighted && <th className="py-1 font-medium">Peso</th>}<th className="py-1 text-right font-medium">Nota</th></tr>
            </thead>
            <tbody>
              {evaluations.map((item) => (
                <tr key={item.id} className="border-t border-foreground/[0.06]">
                  <td className="py-1.5">{item.title}{item.kind === "FINAL" && <span className="text-muted-foreground"> (final)</span>}</td>
                  {weighted && <td className="py-1.5">{gradeBR(item.weight)}</td>}
                  <td className="py-1.5 text-right">{item.score === null ? <span className="text-muted-foreground">—</span> : gradeBR(item.score)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <p className="text-muted-foreground">
          Faltas: {status.absencesUsed} de {status.absencesLimit} permitidas ({gradeBR(status.rule.maxAbsencePct)}% da carga horária).
          {status.average !== null && <> Média atual: {gradeBR(status.average)}.</>}
        </p>
      </div>
    </details>
  );
}

export function RuleButton({ onClick }: { onClick: () => void }) {
  return (
    <Button variant="outline" className="h-11 px-4" onClick={onClick}>
      <IconScale stroke={1.8} /> Regra
    </Button>
  );
}
