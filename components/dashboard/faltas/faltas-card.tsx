import type { AsyncCardProps } from "../card-state";
import { AbsenceSkeleton } from "../skeletons/academic";
import { Dashboard } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
} from "@/components/ui/progress";
import { calculateAbsenceRisk } from "@/lib/absence-rules";
import { cn } from "cn";
import { IconArrowBackUp, IconCalendarPlus } from "@tabler/icons-react";
import type { ReactNode } from "react";

export interface FaltasCardProps extends AsyncCardProps {
  name: string;
  teacher: string;
  room: string;
  schedule: string;
  absences: number;
  absenceLimit: number;
  totalHours: number;
  absenceProgress?: number;
  maxAbsencePct?: number;
  registerAction?: ReactNode;
  onUndo?: () => void;
  onRegister?: () => void;
  isUndoing?: boolean;
  isRegistering?: boolean;
}

export function FaltasCard(props: FaltasCardProps) {
  const {
    name,
    teacher,
    room,
    schedule,
    absences,
    absenceLimit,
    totalHours,
    absenceProgress,
    maxAbsencePct = 25,
    registerAction,
    onUndo,
    onRegister,
    isUndoing,
    isRegistering,
    isLoading,
    error,
    isEmpty,
    emptyMessage,
  } = props;

  const risk = calculateAbsenceRisk(absences, absenceLimit);
  const progressValue =
    absenceProgress ??
    Math.min(
      100,
      absenceLimit > 0 ? (absences / absenceLimit) * 100 : absences > 0 ? 100 : 0,
    );

  return (
    <Dashboard.Card
      className="min-w-0 w-full"
      isLoading={isLoading}
      error={error}
      isEmpty={isEmpty}
      emptyMessage={emptyMessage}
      requestKey="absences"
      skeleton={<AbsenceSkeleton {...props} />}
    >
      <Dashboard.Card.Header>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Dashboard.Card.Title>{name}</Dashboard.Card.Title>
          <span
            className={cn(
              "text-xs font-semibold px-2 py-0.5 rounded-full border",
              risk.badgeClass,
            )}
          >
            {risk.label}
          </span>
        </div>
        <Dashboard.Card.Description>
          {teacher} · Sala {room} · {schedule}
        </Dashboard.Card.Description>
      </Dashboard.Card.Header>

      <Dashboard.Card.Content className="flex flex-col gap-2">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-medium">Faltas acumuladas</p>
            <p className="text-xs text-muted-foreground">
              Limite: {maxAbsencePct}% de {totalHours}h
            </p>
          </div>
          <p className={cn("text-xl font-bold", risk.textClass)}>
            {absences}/{absenceLimit} aulas
          </p>
        </div>

        <Progress value={progressValue}>
          <ProgressLabel>Faltas</ProgressLabel>
          <p className="ms-auto text-xs text-foreground tabular-nums">
            {absences}/{absenceLimit}
          </p>
          <ProgressTrack className={risk.trackClass}>
            <ProgressIndicator className={risk.indicatorClass} />
          </ProgressTrack>
        </Progress>
      </Dashboard.Card.Content>

      <Dashboard.Card.Footer className="flex gap-2">
        <div className="flex w-full flex-col items-stretch gap-2 @sm/card:flex-row @sm/card:items-center">
          {registerAction ?? (
            <Button
              size="lg"
              className="flex-1"
              aria-label={`Registrar falta em ${name}`}
              onClick={onRegister}
              disabled={isRegistering || absences >= totalHours}
            >
              <IconCalendarPlus />
              Registrar falta
            </Button>
          )}
          <Button
            size="lg"
            variant="secondary"
            className="flex-1"
            aria-label={`Desfazer falta em ${name}`}
            onClick={onUndo}
            disabled={isUndoing || absences <= 0}
          >
            <IconArrowBackUp />
            Desfazer
          </Button>
        </div>
      </Dashboard.Card.Footer>
    </Dashboard.Card>
  );
}
