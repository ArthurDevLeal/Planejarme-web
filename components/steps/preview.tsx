"use client";

import { SkyShader } from "@/components/ui/sky-shader";
import { SmoothBox } from "@/components/ui/smooth-box";
import { IconLink } from "@tabler/icons-react";
import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";
import { weekDays } from "./forms/2/types";
import { useCurrentStep, useWizard } from "./wizard-context";

const pop = {
  initial: { opacity: 0, scale: 0.85 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.85 },
};

const averageTypes = { simple: "Simples", weighted: "Ponderada" };

function Stage({ step, label, children }: { step: number; label: string; children: ReactNode }) {
  const current = useCurrentStep();

  return (
    <motion.section aria-label={label} initial={false} animate={{ opacity: step === current ? 1 : 0.6 }}>
      {children}
    </motion.section>
  );
}

function Stat({ label, value }: { label: string; value?: string }) {
  return (
    <div className="min-w-0 flex-1 rounded-[18px] bg-muted px-3 py-2.5">
      <dt className="truncate text-xs font-medium text-muted-foreground">{label}</dt>
      <dd className="truncate text-base font-bold tabular-nums">{value || "—"}</dd>
    </div>
  );
}

/** O semestre se montando enquanto o aluno preenche as etapas; vive no layout para não remontar entre rotas. */
export function Preview() {
  const { setup, disciplines, shortcuts } = useWizard();

  return (
    <SkyShader
      className="min-h-120 lg:h-auto"
      innerClassName="flex h-full items-center justify-center p-4 sm:p-8 xl:p-12"
    >
      <SmoothBox lift radius={28} className="w-full max-w-120" innerClassName="flex flex-col gap-5 p-5 sm:p-6">
        <Stage step={1} label="Dados do curso">
          <h2 className="truncate text-xl font-bold tracking-tight">{setup.course || "Seu curso"}</h2>
          <p className="truncate text-sm text-muted-foreground">{setup.institution || "Sua instituição"}</p>
          <dl className="mt-4 flex gap-2">
            <Stat label="Média" value={setup.average} />
            <Stat label="Faltas" value={setup.absenceLimit} />
            <Stat label="Tipo" value={setup.averageType && averageTypes[setup.averageType]} />
          </dl>
        </Stage>

        <Stage step={2} label="Sua semana">
          <h3 className="text-sm font-semibold">Sua semana</h3>
          <div className="mt-2 grid grid-cols-7 gap-1">
            {weekDays.map((day, index) => (
              <div key={day} className="flex min-h-32 min-w-0 flex-col gap-1 rounded-xl bg-muted p-1">
                <span className="py-0.5 text-center text-xs font-medium text-muted-foreground">{day}</span>
                <AnimatePresence initial={false} mode="popLayout">
                  {disciplines
                    .filter((discipline) => discipline.days.includes(index))
                    .map((discipline) => (
                      <motion.span
                        key={discipline.id}
                        layout
                        {...pop}
                        title={discipline.name}
                        className="line-clamp-2 rounded-lg bg-primary p-1 text-center text-xs leading-tight font-semibold text-primary-foreground"
                      >
                        {discipline.name}
                      </motion.span>
                    ))}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </Stage>

        <Stage step={3} label="Seus atalhos">
          <h3 className="text-sm font-semibold">Seus atalhos</h3>
          <ul className="mt-2 flex min-h-8 flex-wrap gap-1.5">
            <AnimatePresence initial={false} mode="popLayout">
              {shortcuts.map((shortcut) => (
                <motion.li
                  key={shortcut.id}
                  layout
                  {...pop}
                  className="flex h-8 max-w-40 items-center gap-1 rounded-full bg-accent px-3 text-xs font-semibold text-accent-foreground"
                >
                  <IconLink className="size-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{shortcut.name}</span>
                </motion.li>
              ))}
            </AnimatePresence>
            {shortcuts.length === 0 && <li className="text-sm text-muted-foreground">Nenhum por enquanto.</li>}
          </ul>
        </Stage>
      </SmoothBox>
    </SkyShader>
  );
}
