import type { AsyncCardProps } from "../card-state";
import { FinalGradeSkeleton } from "../skeletons/academic";
import { Dashboard } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { IconCalculatorFilled, IconChevronUp } from "@tabler/icons-react";

export function FinalGradeCard(state: AsyncCardProps) {
  return (
    <Dashboard.Card
      {...state}
      requestKey="final-grade"
      skeleton={<FinalGradeSkeleton />}
      className="min-w-0 w-full bg-primary text-primary-foreground"
    >
      <Dashboard.Card.Header className="flex-row items-center justify-between">
        <Dashboard.Card.Title>Histórico de alteração</Dashboard.Card.Title>
        <IconChevronUp />
      </Dashboard.Card.Header>
      <Dashboard.Card.Content>
        <Label htmlFor="nota-final">Buscador de matérias</Label>
        <div className="flex gap-2">
          <div className="flex min-w-0 w-full flex-col gap-2">
            <div className="flex items-center gap-2">
              <Input
                id="nota-final"
                className="min-w-0 flex-1"
                placeholder="Digite sua nota final aqui"
              />
              <Button
                size="icon-lg"
                className="size-12 bg-card text-primary"
                aria-label="Calcular nota final"
              >
                <IconCalculatorFilled />
              </Button>
            </div>
            <p className="text-xs font-light">
              Média final = (Média semestral + Nota da final) / 2
            </p>
          </div>
        </div>
      </Dashboard.Card.Content>
    </Dashboard.Card>
  );
}
