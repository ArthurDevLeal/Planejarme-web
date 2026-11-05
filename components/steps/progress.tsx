"use client";

import { cn } from "@/lib/utils";
import { motion } from "motion/react";
import Link from "next/link";
import { useCurrentStep } from "./wizard-context";

const steps = ["Dados iniciais", "Disciplinas", "Atalhos"];

export function Progress() {
  const current = useCurrentStep();

  return (
    <ol aria-label="Progresso da configuração" className="flex w-full gap-2">
      {steps.map((label, index) => {
        const step = index + 1;

        return (
          <li
            key={label}
            aria-current={step === current ? "step" : undefined}
            className="flex min-w-0 flex-1 flex-col gap-2"
          >
            <span aria-hidden="true" className="h-1 overflow-hidden rounded-full bg-foreground/[0.08]">
              <motion.span
                className="block h-full origin-left rounded-full bg-primary"
                initial={false}
                animate={{ scaleX: step <= current ? 1 : 0 }}
              />
            </span>
            {step < current ? (
              <Link href={`/steps/${step}`} className="truncate text-xs font-medium text-primary hover:underline">
                {label}
              </Link>
            ) : (
              <span
                className={cn(
                  "truncate text-xs font-medium text-muted-foreground",
                  step === current && "font-semibold text-foreground",
                )}
              >
                {label}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
