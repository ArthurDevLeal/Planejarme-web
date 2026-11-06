"use client";

import { useSearchParams } from "next/navigation";
import { createContext, useContext, type ReactNode } from "react";
import { useCalculadoraMediaPage } from "@/hooks/use-calculadora-media-page";

type CalculadoraMediaContextValue = ReturnType<typeof useCalculadoraMediaPage>;

const CalculadoraMediaContext = createContext<CalculadoraMediaContextValue | null>(null);

export function CalculadoraMediaRoot({ children }: { children: ReactNode }) {
  const initialDisciplineId = useSearchParams().get("disciplineId") ?? undefined;
  const value = useCalculadoraMediaPage({ initialDisciplineId });

  return (
    <CalculadoraMediaContext.Provider value={value}>
      {children}
    </CalculadoraMediaContext.Provider>
  );
}

export function useCalculadoraMedia() {
  return useContext(CalculadoraMediaContext);
}
