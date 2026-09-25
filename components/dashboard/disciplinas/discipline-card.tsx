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
  IconFoldersFilled,
  IconHomeLink,
  IconLink,
  IconSquareRoundedCheck,
} from "@tabler/icons-react";

export interface DisciplineCardProps {
  name: string;
  teacher: string;
  room: string;
  schedule: string;
  average: string;
  result: string;
  attendanceProgress: number;
  linksCount: number;
  completedItemsCount: number;
}

export function DisciplineCard({
  name,
  teacher,
  room,
  schedule,
  average,
  result,
  attendanceProgress,
  linksCount,
  completedItemsCount,
}: DisciplineCardProps) {
  return (
    <Dashboard.Card className="min-w-100">
      <Dashboard.Card.Header>
        <div className="flex items-center justify-between">
          <Dashboard.Card.Title>{name}</Dashboard.Card.Title>
          <Button variant="ghost" size="icon-xs" aria-label={`Mais opções para ${name}`}>
            <IconDotsVertical />
          </Button>
        </div>
        <Dashboard.Card.Description>
          {teacher} · Sala {room} · {schedule}
        </Dashboard.Card.Description>
      </Dashboard.Card.Header>

      <Dashboard.Card.Content className="flex flex-col gap-2">
        <div>
          <p className="font-medium">Média atual</p>
          <div className="flex items-center justify-between">
            <p className="text-xl font-bold text-destructive">{average}</p>
            <div className="rounded-sm bg-destructive/30 px-2 py-1 text-xs text-destructive">
              <p>{result}</p>
            </div>
          </div>
        </div>

        <Progress value={attendanceProgress}>
          <ProgressLabel>Frequência</ProgressLabel>
          <ProgressValue />
          <ProgressTrack className="bg-destructive/30">
            <ProgressIndicator className="bg-destructive" />
          </ProgressTrack>
        </Progress>
      </Dashboard.Card.Content>

      <Dashboard.Card.Footer className="flex flex-col gap-4">
        <div className="flex w-full items-center gap-2">
          <Button size="lg" className="flex-1">
            <IconCalendarPlus className="size-5" />
            Registrar falta
          </Button>
          <Button size="lg" className="flex-1">
            Todas as informações
            <IconHomeLink className="size-5" />
          </Button>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <Button size="icon-sm" aria-label={`WhatsApp de ${name}`}>
              <IconBrandWhatsappFilled />
            </Button>
            <Button size="icon-sm" aria-label={`Arquivos de ${name}`}>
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
