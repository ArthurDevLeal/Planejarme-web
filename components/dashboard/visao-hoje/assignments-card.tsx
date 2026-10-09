import type { AsyncCardProps } from "../card-state";
import { AssignmentsSkeleton } from "../skeletons/overview";
import { Dashboard } from "@/components/dashboard";
import { Checkbox } from "@/components/ui/checkbox";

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

interface AssignmentsCardProps extends AsyncCardProps {
  groups: AssignmentGroup[];
  onToggle?: (assignmentId: string) => void;
}

export function AssignmentsCard({
  groups,
  onToggle,
  ...state
}: AssignmentsCardProps) {
  return (
    <Dashboard.Card
      {...state}
      requestKey="assignments"
      skeleton={<AssignmentsSkeleton groups={groups} />}
    >
      <Dashboard.Card.Title>Entregas e avaliações</Dashboard.Card.Title>

      <Dashboard.Card.Content className="grid grid-cols-1 gap-5 @lg/card:grid-cols-2">
        {groups.map((group) => (
          <div key={group.id} className="flex min-w-0 flex-col gap-5">
            <p className="text-sm font-semibold text-destructive">
              Até {group.dueDate}
            </p>
            <div className="flex flex-col gap-5">
              {group.items.map((item) => (
                <div key={item.id} className="flex items-center gap-2">
                  <Checkbox
                    className="size-6"
                    checked={item.done}
                    onCheckedChange={() => onToggle?.(item.id)}
                  />
                  <div>
                    <p className="font-medium">{item.title}</p>
                    <p className="text-muted-foreground text-xs">
                      {item.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </Dashboard.Card.Content>

      <Dashboard.Card.Footer>
        Clique para verificar todas as avaliações
      </Dashboard.Card.Footer>
    </Dashboard.Card>
  );
}
