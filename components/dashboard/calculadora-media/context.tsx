"use client";

import { createContext, useContext, type ReactNode } from "react";
import {
  useCalculadoraMediaPage,
  type CalculadoraMediaPageInitialData,
} from "@/hooks/use-calculadora-media-page";

type CalculadoraMediaContextValue = ReturnType<typeof useCalculadoraMediaPage>;

const CalculadoraMediaContext = createContext<CalculadoraMediaContextValue | null>(null);

export function CalculadoraMediaRoot({
  children,
  ...props
}: CalculadoraMediaPageInitialData & { children: ReactNode }) {
  const value = useCalculadoraMediaPage(props);

  return (
    <CalculadoraMediaContext.Provider value={value}>
      {children}
    </CalculadoraMediaContext.Provider>
  );
}

export function useCalculadoraMedia() {
  return useContext(CalculadoraMediaContext);
}
