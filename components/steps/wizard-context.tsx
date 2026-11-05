"use client";

import { MotionConfig } from "motion/react";
import { usePathname } from "next/navigation";
import { createContext, use, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";
import type { Discipline } from "./forms/2/types";
import type { Shortcut } from "./forms/3/types";

export interface Setup {
  course?: string;
  institution?: string;
  average?: string;
  absenceLimit?: string;
  averageType?: "simple" | "weighted";
}

interface Wizard {
  setup: Setup;
  setSetup: Dispatch<SetStateAction<Setup>>;
  disciplines: Discipline[];
  setDisciplines: Dispatch<SetStateAction<Discipline[]>>;
  shortcuts: Shortcut[];
  setShortcuts: Dispatch<SetStateAction<Shortcut[]>>;
  savedIds: Set<string>;
}

const WizardContext = createContext<Wizard | null>(null);

const wizardSpring = { type: "spring", stiffness: 300, damping: 30 } as const;

// shortcut: até finalizar fica só em memória e some ao recarregar; salvar a cada etapa se isso incomodar.
export function WizardProvider({ children }: { children: ReactNode }) {
  const [setup, setSetup] = useState<Setup>({});
  const [disciplines, setDisciplines] = useState<Discipline[]>([]);
  const [shortcuts, setShortcuts] = useState<Shortcut[]>([]);
  const [savedIds] = useState(() => new Set<string>());

  return (
    <WizardContext value={{ setup, setSetup, disciplines, setDisciplines, shortcuts, setShortcuts, savedIds }}>
      <MotionConfig reducedMotion="user" transition={wizardSpring}>
        {children}
      </MotionConfig>
    </WizardContext>
  );
}

export function useWizard() {
  const wizard = use(WizardContext);
  if (!wizard) throw new Error("useWizard precisa do WizardProvider");
  return wizard;
}

export function useCurrentStep() {
  const step = Number(usePathname().split("/").filter(Boolean).at(-1));
  return Number.isInteger(step) ? step : 1;
}
