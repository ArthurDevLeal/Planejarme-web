import { Skeleton } from "@/components/ui/skeleton";
import { buttonSizes } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

/** Text-shaped placeholders preserve wrapping without exposing readable data. */
export function SkeletonText({
  children = "Conteúdo carregando",
  className,
}: {
  children?: ReactNode;
  className?: string;
}) {
  return (
    <Skeleton
      className={cn(
        "w-fit max-w-full text-transparent [overflow-wrap:anywhere]",
        className,
      )}
    >
      {children}
    </Skeleton>
  );
}
export function SkeletonHeader({
  title,
  description,
  action,
  emptyDescription = false,
}: {
  title: ReactNode;
  description?: ReactNode;
  emptyDescription?: boolean;
  action?: "icon-xs" | "icon-sm";
}) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <SkeletonText className="skeleton-heading text-lg font-semibold">
          {title}
        </SkeletonText>
        {action && <SkeletonAction size={action} />}
      </div>
      {(description || emptyDescription) && (
        <SkeletonText className="text-sm">{description ?? ""}</SkeletonText>
      )}
    </div>
  );
}
export function SkeletonIcon({ className = "size-6" }: { className?: string }) {
  return <Skeleton className={cn("shrink-0", className)} />;
}
export function SkeletonAction({
  children,
  size = "lg",
  icon = false,
  compactWidth = false,
  className,
}: {
  children?: ReactNode;
  size?: "lg" | "sm" | "default" | "icon-xs" | "icon-sm" | "icon";
  icon?: boolean;
  compactWidth?: boolean;
  className?: string;
}) {
  return (
    <Skeleton
      data-skeleton-control
      data-size={compactWidth ? undefined : size}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-4xl border border-transparent text-sm font-medium max-w-full whitespace-normal [overflow-wrap:anywhere]",
        buttonSizes[size],
        "bg-foreground/10 text-transparent",
        className,
      )}
    >
      {icon && (
        <span className={cn("shrink-0", size === "lg" ? "size-6" : "size-4")} />
      )}
      {children}
    </Skeleton>
  );
}
export function SkeletonFooter({ children }: { children: ReactNode }) {
  return (
    <SkeletonText className="mx-auto text-center text-xs">
      {children}
    </SkeletonText>
  );
}
export function SkeletonProgress({
  label = "Frequência",
  value = "60%",
}: {
  label?: string;
  value?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap">
      <SkeletonText className="text-xs font-medium">{label}</SkeletonText>
      <SkeletonText className="ms-auto text-xs tabular-nums">
        {value}
      </SkeletonText>
      <Skeleton className="h-1 w-full rounded-full" />
    </div>
  );
}
export function SkeletonBadge({ children }: { children: ReactNode }) {
  return (
    <SkeletonText className="inline-flex h-5 shrink-0 items-center whitespace-nowrap rounded-full border border-transparent px-2 py-0.5 text-xs font-medium">
      {children}
    </SkeletonText>
  );
}
