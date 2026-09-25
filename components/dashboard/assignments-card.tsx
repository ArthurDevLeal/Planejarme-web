import { Checkbox } from "@/components/ui/checkbox";
import { Card } from "./card";
import { Dashboard } from ".";

export interface Assignment {
  id: string;
  title: string;
  detail: string;
  done?: boolean;
}

export interface AssignmentGroup {
  id: string;
  dueDate: string;
  items: Assignment[];
}

interface AssignmentsCardProps {
  groups: AssignmentGroup[];
  onToggle?: (assignmentId: string) => void;
}

export function AssignmentsCard({ groups, onToggle }: AssignmentsCardProps) {
  return (
    <Dashboard.Card >
      <Dashboard.Card.Title>Entregas e avaliações</Dashboard.Card.Title>

      <Dashboard.Card.Content className="flex gap-6 overflow-x-auto w-full pb-2">
        {groups.map((group) => (
          <div key={group.id} className="flex flex-col gap-4 min-w-70 shrink-0">
            <p className="text-sm font-semibold text-destructive">Até {group.dueDate}</p>
            <div className="flex flex-col gap-3">
              {group.items.map((item) => (
                <div key={item.id} className="flex items-center gap-2">
                  <Checkbox
                    className="size-6"
                    checked={item.done}
                    onCheckedChange={() => onToggle?.(item.id)}
                  />
                  <div>
                    <p className="font-medium">{item.title}</p>
                    <p className="text-muted-foreground text-xs">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </Dashboard.Card.Content>

      <Dashboard.Card.Footer>Clique para verificar todas as avaliações</Dashboard.Card.Footer>
    </Dashboard.Card>
  );
}