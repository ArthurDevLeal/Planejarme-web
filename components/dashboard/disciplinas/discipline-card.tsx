import Link from "next/link";
import { createElement } from "react";
import { disciplineIcon } from "@/lib/discipline-appearance";
import { cn } from "@/lib/utils";
import type { DisciplineStatusPayload } from "@/lib/approval";
import { TONE_BADGE, VERDICT_LABEL, verdictTone } from "@/lib/verdict";
import { SituationLine, SituationPair } from "./situation";
import type { AsyncCardProps } from "../card-state";
import { DisciplineSkeleton } from "../skeletons/academic";
import { Dashboard } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from "@/components/ui/progress";
import {
  IconBrandWhatsappFilled,
  IconCalendarPlus,
  IconAlertTriangle,
  IconFoldersFilled,
  IconHomeLink,
  IconLink,
  IconSquareRoundedCheck,
} from "@tabler/icons-react";

export interface DisciplineCardProps extends AsyncCardProps {
  name: string;
  teacher: string;
  room: string;
  schedule: string;
  hasScheduleWarning?: boolean;
  average: string;
  result: string;
  attendanceProgress: number;
  riskStatus?: "normal" | "attention" | "critical";
  linksCount: number;
  completedItemsCount: number;
  isLimitReached?: boolean;
  onRegisterAbsence?: () => void;
  href?: string;
  /** Cor e ícone escolhidos pelo aluno; sem eles o card fica como sempre foi. */
  tone?: { bg: string; ink: string };
  icon?: string | null;
  /** Só cabeçalho, média e frequência: a prévia do formulário de disciplina. */
  compact?: boolean;
  /** Situação calculada pela API; sem ela (prévia do formulário) o card mostra média e frequência. */
  status?: DisciplineStatusPayload;
}

export function DisciplineCard(props: DisciplineCardProps) {
  const {
    name,
    teacher,
    room,
    schedule,
    hasScheduleWarning,
    average,
    result,
    attendanceProgress,
    riskStatus = "normal",
    linksCount,
    completedItemsCount,
    isLimitReached = false,
    onRegisterAbsence,
    href,
    tone,
    icon,
    compact = false,
    status,
    isLoading,
    error,
    isEmpty,
    emptyMessage,
  } = props;
  const resultTone =
    result === "Aprovado"
      ? { text: "text-affirmative", badge: "bg-affirmative/12 text-affirmative" }
      : result === "Reprovado"
        ? { text: "text-destructive", badge: "bg-destructive/12 text-[#C62F35]" }
        : { text: "text-muted-foreground", badge: "bg-foreground/[0.06] text-muted-foreground" };

  return (
    <Dashboard.Card
      className="relative min-w-0 w-full transition-colors has-[[data-card-link]:hover]:bg-foreground/[0.015]"
      isLoading={isLoading}
      error={error}
      isEmpty={isEmpty}
      emptyMessage={emptyMessage}
      requestKey="disciplines"
      skeleton={<DisciplineSkeleton {...props} />}
    >
      <Dashboard.Card.Header>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Dashboard.Card.Title className="flex min-w-0 items-center gap-2">
            {tone && createElement(disciplineIcon(icon), { className: "size-5 shrink-0", style: { color: tone.ink }, stroke: 1.8, "aria-hidden": true })}
            {href ? (
              <Link href={href} data-card-link className="rounded-lg outline-none after:absolute after:inset-0 after:rounded-[28px] focus-visible:after:outline-2 focus-visible:after:outline-offset-[-3px] focus-visible:after:outline-primary">
                {name}
              </Link>
            ) : name}
          </Dashboard.Card.Title>
        </div>
        <Dashboard.Card.Description>
          {teacher} · Sala {room} · {schedule}
          {hasScheduleWarning && <IconAlertTriangle className="ml-1 inline size-4 text-amber-500" aria-label="Horário pendente" />}
        </Dashboard.Card.Description>
      </Dashboard.Card.Header>

      {status ? (
        <Dashboard.Card.Content className="flex flex-col gap-3">
          <div className="flex justify-end">
            <p className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", TONE_BADGE[verdictTone(status.verdict)])}>{VERDICT_LABEL[status.verdict]}</p>
          </div>
          <dl className="grid grid-cols-2 gap-3">
            <SituationPair status={status} />
          </dl>
          <SituationLine status={status} />
        </Dashboard.Card.Content>
      ) : (
      <Dashboard.Card.Content className="flex flex-col gap-2">
        <div>
          <p className="text-xs font-medium text-muted-foreground">Média atual</p>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className={cn("text-2xl font-bold tabular-nums tracking-tight", resultTone.text)}>{average}</p>
            <p className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", resultTone.badge)}>{result}</p>
          </div>
        </div>

        <Progress value={attendanceProgress}>
          <ProgressLabel>Frequência</ProgressLabel>
          <ProgressValue />
          <ProgressTrack
            className={
              riskStatus === "normal"
                ? "bg-affirmative/30"
                : riskStatus === "attention"
                  ? "bg-orange-500/30"
                  : "bg-destructive/30"
            }
          >
            <ProgressIndicator
              className={
                riskStatus === "normal"
                  ? "bg-affirmative"
                  : riskStatus === "attention"
                    ? "bg-orange-500"
                    : "bg-destructive"
              }
            />
          </ProgressTrack>
        </Progress>
      </Dashboard.Card.Content>
      )}

      {!compact && <Dashboard.Card.Footer className="flex flex-col gap-4">
        <div className="flex w-full flex-col items-stretch gap-2 @sm/card:flex-row @sm/card:items-center">
          <Button
            size="lg"
            className="relative z-10 flex-1"
            onClick={onRegisterAbsence}
            disabled={isLimitReached}
            aria-label={`Registrar falta em ${name}`}
          >
            <IconCalendarPlus className="size-5" />
            Registrar falta
          </Button>
          <Button size="lg" variant="secondary" className="relative z-10 flex-1 whitespace-nowrap" disabled={!href} nativeButton={!href} render={href ? <Link href={href} tabIndex={-1} aria-hidden /> : undefined}>
            Todas as informações
            <IconHomeLink className="size-5" />
          </Button>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <Button size="icon-sm" variant="secondary" disabled title="Em breve" aria-label={`WhatsApp de ${name} (em breve)`}>
              <IconBrandWhatsappFilled />
            </Button>
            <Button size="icon-sm" variant="secondary" disabled title="Em breve" aria-label={`Arquivos de ${name} (em breve)`}>
              <IconFoldersFilled />
            </Button>
          </div>
          <div className="flex items-center gap-3 text-muted-foreground">
            <div className="flex items-center">
              <IconLink className="size-4" />
              <p className="text-sm">{linksCount}</p>
            </div>
            <div className="flex items-center">
              <IconSquareRoundedCheck className="size-4" />
              <p className="text-xs">{completedItemsCount}</p>
            </div>
          </div>
        </div>
      </Dashboard.Card.Footer>}
    </Dashboard.Card>
  );
}
