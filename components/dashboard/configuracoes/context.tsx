"use client";

import { createContext, useContext } from "react";
import type { SettingsPageHook } from "@/hooks/use-settings-page";

export const SettingsContext = createContext<SettingsPageHook | null>(null);

export function useSettings() {
  const value = useContext(SettingsContext);
  if (!value) {
    throw new Error("useSettings precisa estar dentro de Dashboard.Configuracoes.Root.");
  }
  return value;
}
