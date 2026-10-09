import { cn } from "@/lib/utils";
import type { StepsConnectorProps } from "./types";

export function Connector({ hidden, className, ...props }: StepsConnectorProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "hidden lg:block absolute right-3.5 top-1/2 h-full w-px bg-muted-foreground/40 data-[step-last=true]:hidden",
        hidden && "hidden",
        className,
      )}
      {...props}
    />
  );
}
