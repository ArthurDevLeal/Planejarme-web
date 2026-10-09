import { cn } from "@/lib/utils";
import type { StepsIndicatorProps } from "./types";

export function Indicator({ children, className, ...props }: StepsIndicatorProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "absolute left-0 lg:left-auto lg:right-0 z-10 flex size-7 items-center justify-center rounded-full bg-muted-foreground text-base font-bold text-background transition-colors data-[step-state=current]:bg-foreground data-[step-state=completed]:bg-primary",
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
