import { cn } from "@/lib/utils";
import { Children, cloneElement, isValidElement } from "react";
import type { StepsItemProps, StepsRootProps, StepState } from "./types";

function getStepState(index: number, activeStep: number): StepState {
  if (index < activeStep) return "completed";
  if (index === activeStep) return "current";
  return "upcoming";
}

export function Root({ activeStep = 0, children, className, ...props }: StepsRootProps) {
  const items = Children.toArray(children);

  return (
    <ol aria-label="Progresso da configuração" className={cn("flex flex-col gap-3 lg:gap-0", className)} {...props}>
      {items.map((child, index) => {
        if (!isValidElement<StepsItemProps>(child)) return child;

        return cloneElement(child, {
          index,
          isLast: index === items.length - 1,
          state: child.props.state ?? getStepState(index, activeStep),
        });
      })}
    </ol>
  );
}
