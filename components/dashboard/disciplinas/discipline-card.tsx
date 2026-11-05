import { cn } from "@/lib/utils";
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
  IconDotsVertical,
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
    isLoading,
    error,
    isEmpty,
    emptyMessage,
  } = props;
  // Values come from use-disciplines-page: "Aprovado" | "Reprovado" | "Sem notas".
  const resultTone =
    result === "Aprovado"
      ? { text: "text-affirmative", badge: "bg-affirmative/12 text-affirmative" }
      : result === "Reprovado"
        ? { text: "text-destructive", badge: "bg-destructive/12 text-[#C62F35]" }
        : { text: "text-muted-foreground", badge: "bg-foreground/[0.06] text-muted-foreground" };

  return (
    <Dashboard.Card
      className="min-w-0 w-full"
      isLoading={isLoading}
      error={error}
      isEmpty={isEmpty}
      emptyMessage={emptyMessage}
      requestKey="disciplines"
      skeleton={<DisciplineSkeleton {...props} />}
    >
      <Dashboard.Card.Header>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Dashboard.Card.Title>{name}</Dashboard.Card.Title>
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={`Mais opções para ${name}`}
          >
            <IconDotsVertical />
          </Button>
        </div>
        <Dashboard.Card.Description>
          {teacher} · Sala {room} · {schedule}
          {hasScheduleWarning && <IconAlertTriangle className="ml-1 inline size-4 text-amber-500" aria-label="Horário pendente" />}
        </Dashboard.Card.Description>
      </Dashboard.Card.Header>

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

      <Dashboard.Card.Footer className="flex flex-col gap-4">
        <div className="flex w-full flex-col items-stretch gap-2 @sm/card:flex-row @sm/card:items-center">
          <Button
            size="lg"
            className="flex-1"
            onClick={onRegisterAbsence}
            disabled={isLimitReached}
            aria-label={`Registrar falta em ${name}`}
          >
            <IconCalendarPlus className="size-5" />
            Registrar falta
          </Button>
          <Button size="lg" variant="secondary" className="flex-1 whitespace-nowrap" disabled title="Em breve" aria-label="Todas as informações (em breve)">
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
      </Dashboard.Card.Footer>
    </Dashboard.Card>
  );
}
