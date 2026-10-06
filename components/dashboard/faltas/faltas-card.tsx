import { Dashboard } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import { Progress, ProgressIndicator, ProgressLabel, ProgressTrack } from "@/components/ui/progress";
import { IconArrowBackUp, IconCalendarPlus } from "@tabler/icons-react";
import type { ReactNode } from "react";

export interface FaltasCardProps {
  name: string;
  teacher: string;
  room: string;
  schedule: string;
  absences: number;
  absenceLimit: number;
  totalHours: number;
  absenceProgress: number;
  registerAction?: ReactNode;
}

export function FaltasCard({
  name,
  teacher,
  room,
  schedule,
  absences,
  absenceLimit,
  totalHours,
  absenceProgress,
  registerAction,
}: FaltasCardProps) {
  return (
    <Dashboard.Card className="min-w-100 ">
      <Dashboard.Card.Header>
        <Dashboard.Card.Title>{name}</Dashboard.Card.Title>
        <Dashboard.Card.Description>
          {teacher} · Sala {room} · {schedule}
        </Dashboard.Card.Description>
      </Dashboard.Card.Header>

      <Dashboard.Card.Content className="flex flex-col gap-2">
        <div>
          <div className="flex items-center justify-between">
            <p className="font-medium">Faltas acumuladas</p>
            <p className="text-xs text-muted-foreground">Limite: 25% de {totalHours}h</p>
          </div>
          <p className="text-xl font-bold text-destructive">
            {absences}/{absenceLimit} aulas
          </p>
        </div>

        <Progress value={absenceProgress}>
          <ProgressLabel>Faltas</ProgressLabel>
          <p className="ms-auto text-xs text-foreground tabular-nums">
            {absenceProgress}/{absenceLimit}
          </p>
          <ProgressTrack className="bg-destructive/30">
            <ProgressIndicator className="bg-destructive" />
          </ProgressTrack>
        </Progress>
      </Dashboard.Card.Content>

      <Dashboard.Card.Footer className="flex gap-2">
        <div className="flex w-full items-center gap-2">
          {registerAction ?? (
            <Button size="lg" className="flex-1" aria-label={`Registrar falta em ${name}`}>
              <IconCalendarPlus />
              Registrar falta
            </Button>
          )}
          <Button size="lg" variant="secondary" className="flex-1" aria-label={`Desfazer falta em ${name}`}>
            <IconArrowBackUp />
            Desfazer
          </Button>
        </div>
      </Dashboard.Card.Footer>
    </Dashboard.Card>
  );
}
