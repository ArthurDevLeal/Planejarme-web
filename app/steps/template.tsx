"use client";

import { useCurrentStep } from "@/components/steps/wizard-context";
import { motion } from "motion/react";
import { useEffect, useState } from "react";

// O template remonta a cada rota; aqui fica a etapa anterior para saber de que lado a nova entra.
let lastStep = 0;

export default function StepsTemplate({ children }: { children: React.ReactNode }) {
  const step = useCurrentStep();
  const [direction] = useState(() => (step >= lastStep ? 1 : -1));

  useEffect(() => {
    lastStep = step;
  }, [step]);

  return (
    <motion.div
      className="flex w-full flex-1"
      initial={{ opacity: 0, x: direction * 40 }}
      animate={{ opacity: 1, x: 0 }}
    >
      {children}
    </motion.div>
  );
}
