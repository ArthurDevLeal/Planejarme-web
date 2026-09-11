import type { HTMLAttributes, ReactNode } from "react";

export type StepState = "completed" | "current" | "upcoming";

export interface StepDataAttrs {
  "data-step-state"?: StepState;
  "data-step-last"?: boolean;
}

export interface StepsRootProps extends HTMLAttributes<HTMLOListElement> {
  activeStep?: number;
  children: ReactNode;
}

export interface StepsItemProps extends HTMLAttributes<HTMLLIElement> {
  index?: number;
  state?: StepState;
  isLast?: boolean;
  children: ReactNode;
}

export interface StepsLabelProps extends HTMLAttributes<HTMLSpanElement>, StepDataAttrs {}

export interface StepsIndicatorProps extends HTMLAttributes<HTMLSpanElement>, StepDataAttrs {
  children?: ReactNode;
}

export interface StepsConnectorProps extends HTMLAttributes<HTMLSpanElement>, StepDataAttrs {
  hidden?: boolean;
}

