"use client";

import { SmoothBox } from "@/components/ui/smooth-box";
import { cn } from "@/lib/utils";
import type { ComponentProps, ReactNode } from "react";
import {
  cardRequests,
  useCardState,
  type AsyncCardProps,
  type CardRequest,
} from "./card-state";

interface CardProps extends ComponentProps<"div">, AsyncCardProps {
  requestKey?: CardRequest;
  skeleton?: ReactNode;
  /** Item inside another card: same tinted well as the other inner items, no edge or lift. */
  flat?: boolean;
}

export function CardRoot({
  className,
  children,
  requestKey,
  skeleton,
  isLoading,
  error,
  isEmpty,
  emptyMessage = "Nenhum item encontrado.",
  flat = false,
  ...props
}: CardProps) {
  const state = useCardState({ isLoading, error, isEmpty }, requestKey);
  return (
    <SmoothBox
      data-card-key={requestKey}
      radius={flat ? 22 : 28}
      border={flat ? 0 : undefined}
      // The rim paints behind the fill even at 0px, which would darken the translucent well.
      borderTop={flat ? "transparent" : undefined}
      borderBottom={flat ? "transparent" : undefined}
      lift={!flat}
      className="min-w-0 max-w-full"
      innerClassName={cn(
        "@container/card flex min-w-0 max-w-full flex-col gap-5 px-4 py-5 sm:px-6 sm:py-6 xl:px-8 [overflow-wrap:anywhere]",
        flat && "bg-foreground/[0.035]",
        className,
      )}
      {...props}
      aria-busy={state.isLoading || props["aria-busy"] || undefined}
      aria-labelledby={
        state.error || state.isEmpty ? undefined : props["aria-labelledby"]
      }
      aria-label={
        state.error || state.isEmpty
          ? (props["aria-label"] ??
            (requestKey ? cardRequests[requestKey] : "Card"))
          : props["aria-label"]
      }
    >
      {state.isLoading ? (
        <>
          <span role="status" className="sr-only">
            Carregando {requestKey ? cardRequests[requestKey] : "conteúdo"}…
          </span>
          <div aria-hidden="true" data-card-skeleton className="contents">
            {skeleton}
          </div>
        </>
      ) : state.error ? (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      ) : state.isEmpty ? (
        <p className="text-sm text-muted-foreground">{emptyMessage}</p>
      ) : (
        children
      )}
    </SmoothBox>
  );
}
