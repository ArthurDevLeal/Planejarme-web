import type { AsyncCardProps } from "../card-state";
import { SubjectsSkeleton } from "../skeletons/overview";
import { Dashboard } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import { IconFilesFilled, IconUsers } from "@tabler/icons-react";

export interface SubjectItem {
  id: string;
  name: string;
  averages: number[];
}

interface SubjectsCardProps extends AsyncCardProps {
  subjects: SubjectItem[];
}

export function SubjectsCard({ subjects, ...state }: SubjectsCardProps) {
  return (
    <Dashboard.Card
      {...state}
      requestKey="subjects"
      skeleton={<SubjectsSkeleton subjects={subjects} />}
    >
      <Dashboard.Card.Title>Resumo das disciplinas</Dashboard.Card.Title>

      <Dashboard.Card.Content className="grid grid-cols-1 gap-5 @lg/card:grid-cols-2">
        {subjects.map((s) => (
          <div key={s.id} className="flex gap-4 min-w-0">
            <div className="flex flex-col">
              <p className="font-medium">{s.name}</p>
              {s.averages.map((avg, i) => (
                <p key={i} className="text-muted-foreground">
                  Média atual:{" "}
                  <span className="font-heading text-lg font-bold text-primary">
                    {avg}/10
                  </span>
                </p>
              ))}
            </div>
            <div className="flex shrink-0 flex-col justify-between">
              <Button size="icon-sm">
                <IconUsers />
              </Button>
              <Button size="icon-sm">
                <IconFilesFilled />
              </Button>
            </div>
          </div>
        ))}
      </Dashboard.Card.Content>

      <Dashboard.Card.Footer>
        Clique para acessar o resumo de todas as disciplinas
      </Dashboard.Card.Footer>
    </Dashboard.Card>
  );
}
