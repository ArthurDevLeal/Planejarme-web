"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useArquivosPage, type ArquivosPageHook, type ArquivosPageInitialData } from "@/hooks/use-arquivos-page";

const ArquivosContext = createContext<ArquivosPageHook | null>(null);

export function ArquivosProvider({
  children,
  ...props
}: ArquivosPageInitialData & { children: ReactNode }) {
  const value = useArquivosPage(props);
  return (
    <ArquivosContext.Provider value={value}>
      {children}
    </ArquivosContext.Provider>
  );
}

export function useArquivosContext() {
  const context = useContext(ArquivosContext);
  if (!context) {
    throw new Error("useArquivosContext deve ser utilizado dentro de um ArquivosProvider");
  }
  return context;
}
