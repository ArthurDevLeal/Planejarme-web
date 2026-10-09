"use client";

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
  ...props
}: CardProps) {
  const state = useCardState({ isLoading, error, isEmpty }, requestKey);
  return (
    <div
      data-card-key={requestKey}
      className={cn(
        "@container/card flex min-w-0 max-w-full flex-col gap-5 rounded-3xl bg-card px-4 py-5 sm:px-6 sm:py-6 xl:px-8 [overflow-wrap:anywhere]",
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
    </div>
  );
}
