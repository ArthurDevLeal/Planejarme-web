import { cn } from "@/lib/utils";
import type { StepsLabelProps } from "./types";

export function Label({ className, ...props }: StepsLabelProps) {
  return (
    <span
      className={cn(
        "mr-9 text-right text-lg font-bold leading-tight tracking-tight text-muted-foreground transition-colors data-[step-state=current]:text-foreground data-[step-state=completed]:text-primary",
        className,
      )}
      {...props}
    />
  );
}
