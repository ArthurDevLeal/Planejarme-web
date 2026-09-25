import { Button } from "@/components/ui/button";
import { IconFilesFilled, IconUsers } from "@tabler/icons-react";
import { Card } from "./card";
import { Dashboard } from ".";

export interface SubjectItem {
  id: string;
  name: string;
  averages: number[];
}

interface SubjectsCardProps {
  subjects: SubjectItem[];
}

export function SubjectsCard({ subjects }: SubjectsCardProps) {
  return (
    <Dashboard.Card>
      <Dashboard.Card.Title>Resumo das disciplinas</Dashboard.Card.Title>

      <Dashboard.Card.Content className="grid grid-rows-2 grid-cols-2 gap-x-4 gap-y-4">
        {subjects.map((s) => (
          <div key={s.id} className="flex gap-4 w-72 shrink-0">
            <div className="flex flex-col">
              <p className="font-medium">{s.name}</p>
              {s.averages.map((avg, i) => (
                <p key={i} className="text-muted-foreground">
                  Média atual: <span className="font-heading text-lg font-bold text-primary">{avg}/10</span>
                </p>
              ))}
            </div>
            <div className="flex flex-col justify-between">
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

      <Dashboard.Card.Footer>Clique para acessar o resumo de todas as disciplinas</Dashboard.Card.Footer>
    </Dashboard.Card>
  );
}
