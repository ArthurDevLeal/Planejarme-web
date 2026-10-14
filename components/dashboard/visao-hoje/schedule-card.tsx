import Link from "next/link";
import { IconAlertTriangle } from "@tabler/icons-react";
import type { RenderCheckbox } from "./checkboxes";
import type { AsyncCardProps } from "../card-state";
import { ScheduleSkeleton } from "../skeletons/overview";
import { Dashboard } from "@/components/dashboard";
import { Checkbox } from "@/components/ui/checkbox";

export interface ClassItem {
  id: string;
  time: string;
  subject: string;
  detail: string;
  attended?: boolean;
  timePending?: boolean;
  isPending?: boolean;
}

interface ScheduleCardProps extends AsyncCardProps {
  classes: ClassItem[];
  renderCheckbox?: RenderCheckbox<ClassItem>;
  onToggleAttendance?: (id: string) => void;
}

export function ScheduleCard({
  classes,
  onToggleAttendance,
  renderCheckbox,
  ...state
}: ScheduleCardProps) {
  return (
    <Dashboard.Card
      {...state}
      requestKey="schedule"
      skeleton={<ScheduleSkeleton classes={classes} />}
    >
      <Dashboard.Card.Header>
        <Dashboard.Card.Title>Seu cronograma</Dashboard.Card.Title>
        <Dashboard.Card.Description>
          Marque as aulas que você obteve a presença.
        </Dashboard.Card.Description>
      </Dashboard.Card.Header>

      <Dashboard.Card.Content className="grid grid-cols-1 gap-5 @lg/card:grid-cols-2">
        {classes.map((c) => (
          <div key={c.id} className="flex items-center gap-2 min-w-0">
            <p className="text-lg font-bold text-primary">{c.time}{c.timePending && <Link href="/dashboard/tarefas/calendario" aria-label={`Definir horário de ${c.subject}`} title="Horário pendente. Defina no calendário."><IconAlertTriangle className="ml-1 inline size-4 text-destructive" /></Link>}</p>
            <div className="min-w-0 flex-1">
              <p className="font-medium">{c.subject}</p>
              <p className="text-muted-foreground text-xs">{c.detail}</p>
            </div>
            {renderCheckbox ? renderCheckbox(c) : <Checkbox
              className="size-6 ml-auto"
              checked={c.attended}
              onCheckedChange={() => onToggleAttendance?.(c.id)}
              aria-label={`Presença em ${c.subject}`}
            />}
          </div>
        ))}
      </Dashboard.Card.Content>

      <Dashboard.Card.Footer>
        <Link href="/dashboard/tarefas/calendario">Clique para acessar calendário completo</Link>
      </Dashboard.Card.Footer>
    </Dashboard.Card>
  );
}
