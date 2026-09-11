import { cn } from "@/lib/utils";
import { Children, cloneElement, isValidElement } from "react";
import type { StepDataAttrs, StepsItemProps } from "./types";

export function Item({ state = "upcoming", isLast = false, children, className, ...props }: StepsItemProps) {
  return (
    <li
      className={cn("relative flex min-h-35 items-center justify-end", className)}
      data-state={state}
      aria-current={state === "current" ? "step" : undefined}
      {...props}
    >
      {Children.map(children, (child) => {
        if (!isValidElement<StepDataAttrs>(child)) return child;

        return cloneElement(child, {
          "data-step-state": state,
          "data-step-last": isLast,
        });
      })}
    </li>
  );
}
