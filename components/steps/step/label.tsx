import { cn } from "@/lib/utils";
import type { StepsLabelProps } from "./types";

export function Label({ className, ...props }: StepsLabelProps) {
  return (
    <span
      className={cn(
        "ml-10 text-left text-sm lg:ml-0 lg:mr-9 lg:text-right lg:text-lg font-bold leading-tight tracking-tight text-muted-foreground transition-colors data-[step-state=current]:text-foreground data-[step-state=completed]:text-primary",
        className,
      )}
      {...props}
    />
  );
}
