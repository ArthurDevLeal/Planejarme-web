"use client";

import type { AsyncCardProps } from "../card-state";
import { FinalGradeSkeleton } from "../skeletons/academic";
import { Dashboard } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { IconCalculatorFilled, IconChevronUp } from "@tabler/icons-react";
import { useCalculadoraMedia } from "./context";
import { cn } from "@/lib/utils";
import { formatGrade } from "@/lib/calculadora-helpers";

export function FinalGradeCard(state: AsyncCardProps = {}) {
  const calc = useCalculadoraMedia();

  return (
    <Dashboard.Card
      {...state}
      isLoading={state.isLoading ?? calc?.isLoading}
      error={state.error !== undefined ? state.error : calc?.error}
      requestKey="final-grade"
      skeleton={<FinalGradeSkeleton />}
      className="min-w-0 w-full bg-primary text-primary-foreground"
    >
      <Dashboard.Card.Header className="flex-row items-center justify-between">
        <Dashboard.Card.Title>Simulação da prova final</Dashboard.Card.Title>
        <IconChevronUp aria-hidden="true" />
      </Dashboard.Card.Header>
      <Dashboard.Card.Content>
        <Label htmlFor="nota-final" className="text-primary-foreground">
          Simulação da nota final
        </Label>
        <div className="flex gap-2">
          <div className="flex min-w-0 w-full flex-col gap-2">
            <div className="flex items-center gap-2">
              <Input
                id="nota-final"
                type="number"
                step="0.1"
                min={0}
                max={10}
                className="min-w-0 flex-1 bg-primary-foreground/10 text-primary-foreground placeholder:text-primary-foreground/50 border-primary-foreground/20"
                placeholder="Digite sua nota final aqui"
                value={calc?.finalExamInput ?? ""}
                onChange={(e) => calc?.setFinalExamInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    calc?.handleCalculateFinal();
                  }
                }}
              />
              <Button
                size="icon-lg"
                type="button"
                className="size-12 bg-card text-primary hover:bg-card/90"
                aria-label="Calcular nota final"
                onClick={calc?.handleCalculateFinal}
              >
                <IconCalculatorFilled />
              </Button>
            </div>
            <p className="text-xs font-light text-primary-foreground/80">
              {calc?.finalFormula ?? "Média final = (Média semestral + Nota da final) / 2"}
            </p>

            {calc?.finalSimulationResult && (
              <div
                role="status"
                className={cn(
                  "mt-2 rounded-xl p-3 text-sm font-medium",
                  calc.finalSimulationResult.passed
                    ? "bg-primary-foreground/20 text-primary-foreground"
                    : "bg-destructive/80 text-destructive-foreground",
                )}
              >
                Média final simulada:{" "}
                <span className="font-bold">
                  {formatGrade(calc.finalSimulationResult.calculatedAverage, calc.roundingMode)} / 10
                </span>{" "}
                —{" "}
                {calc.finalSimulationResult.passed
                  ? "Aprovado na final!"
                  : `Abaixo da meta de aprovação (${formatGrade(calc.passingScore, calc.roundingMode)})`}
              </div>
            )}
          </div>
        </div>
      </Dashboard.Card.Content>
    </Dashboard.Card>
  );
}
