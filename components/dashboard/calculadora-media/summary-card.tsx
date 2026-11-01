"use client";

import type { AsyncCardProps } from "../card-state";
import { GradeSummarySkeleton } from "../skeletons/academic";
import { Dashboard } from "@/components/dashboard";
import { useCalculadoraMedia } from "./context";
import { cn } from "@/lib/utils";
import { formatGrade } from "@/lib/calculadora-helpers";

interface SummaryCardProps extends AsyncCardProps {
  title: string;
  score?: string;
  description?: string;
  highlight?: string;
}

export function SummaryCard({
  title,
  score,
  description,
  highlight,
  ...state
}: SummaryCardProps) {
  const calc = useCalculadoraMedia();

  const isCurrent = title === "Média atual";
  const isFinal = title === "Nota na final";

  let displayScore = score ?? "—/10";
  let displayDescription = description ?? "";
  let displayHighlight = highlight;
  let isPositive = false;

  if (calc) {
    if (calc.selectedDiscipline) {
      if (isCurrent) {
        displayScore =
          calc.currentAverage !== null
            ? `${formatGrade(calc.currentAverage, calc.roundingMode)}/10`
            : "—/10";
        displayDescription = calc.neededNext.description;
        displayHighlight = calc.neededNext.highlight;
        isPositive =
          calc.currentAverage !== null &&
          calc.currentAverage >= calc.passingScore;
      } else if (isFinal) {
        displayScore = calc.finalGradeStatus.scoreText;
        displayDescription = calc.finalGradeStatus.description;
        displayHighlight = undefined;
        isPositive = calc.finalGradeStatus.needed === 0;
      }
    } else {
      if (isCurrent) {
        displayScore = "—/10";
        displayDescription = "Selecione uma matéria";
        displayHighlight = undefined;
      } else if (isFinal) {
        displayScore = "—/10";
        displayDescription = "Selecione uma matéria para calcular a final.";
        displayHighlight = undefined;
      }
    }
  }

  return (
    <Dashboard.Card
      className="min-w-0 w-full"
      {...state}
      isLoading={state.isLoading ?? calc?.isLoading}
      error={state.error !== undefined ? state.error : calc?.error}
      requestKey="grade-summary"
      skeleton={
        <GradeSummarySkeleton
          title={title}
          score={displayScore}
          description={displayDescription}
          highlight={displayHighlight}
        />
      }
    >
      <Dashboard.Card.Header>
        <Dashboard.Card.Title>{title}</Dashboard.Card.Title>
        <p
          className={cn(
            "text-xl font-bold",
            isPositive ? "text-affirmative" : "text-destructive",
          )}
        >
          {displayScore}
        </p>
      </Dashboard.Card.Header>
      <Dashboard.Card.Content>
        <p className="text-xs text-muted-foreground">
          {displayDescription}{" "}
          {displayHighlight && (
            <span className="rounded-[4px] bg-orange-400/30 px-2 py-1 text-orange-400">
              {displayHighlight}
            </span>
          )}
        </p>
      </Dashboard.Card.Content>
    </Dashboard.Card>
  );
}
