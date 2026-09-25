import { Checkbox } from "@/components/ui/checkbox";
import { Card } from "./card";
import { Dashboard } from ".";

export interface ClassItem {
  id: string;
  time: string;
  subject: string;
  detail: string;
  attended?: boolean;
}

interface ScheduleCardProps {
  classes: ClassItem[];
  onToggleAttendance?: (id: string) => void;
}

export function ScheduleCard({ classes, onToggleAttendance }: ScheduleCardProps) {
  return (
    <Dashboard.Card>
      <Dashboard.Card.Header>
        <Dashboard.Card.Title>Seu cronograma</Dashboard.Card.Title>
        <Dashboard.Card.Description>Marque as aulas que você obteve a presença.</Dashboard.Card.Description>
      </Dashboard.Card.Header>

      <Dashboard.Card.Content className="grid grid-rows-2 grid-cols-2 gap-x-4 gap-y-4">
        {classes.map((c) => (
          <div key={c.id} className="flex items-center gap-2 w-64 shrink-0">
            <p className="text-lg font-bold text-primary">{c.time}</p>
            <div>
              <p className="font-medium">{c.subject}</p>
              <p className="text-muted-foreground text-xs">{c.detail}</p>
            </div>
            <Checkbox
              className="size-6 ml-auto"
              checked={c.attended}
              onCheckedChange={() => onToggleAttendance?.(c.id)}
            />
          </div>
        ))}
      </Dashboard.Card.Content>

      <Dashboard.Card.Footer>Clique para acessar calendário completo</Dashboard.Card.Footer>
    </Dashboard.Card>
  );
}