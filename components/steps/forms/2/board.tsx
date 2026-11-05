"use client";

import { AnimatePresence, motion } from "motion/react";
import { Steps } from "../..";
import { useWizard } from "../../wizard-context";
import { DisciplineCard } from "./card";
import { DisciplineForm } from "./form";
import type { DayTime } from "./types";

export function DisciplineBoard() {
  const { disciplines, setDisciplines } = useWizard();

  function addDiscipline(values: { name: string; hours: string }) {
    setDisciplines((current) => [{ ...values, id: crypto.randomUUID(), days: [0, 4] }, ...current]);
  }

  function removeDiscipline(id: string) {
    setDisciplines((current) => current.filter((discipline) => discipline.id !== id));
  }

  function toggleDay(id: string, day: number) {
    setDisciplines((current) =>
      current.map((discipline) =>
        discipline.id === id
          ? {
              ...discipline,
              days: discipline.days.includes(day)
                ? discipline.days.filter((selectedDay) => selectedDay !== day)
                : [...discipline.days, day],
            }
          : discipline,
      ),
    );
  }

  function changeTime(id: string, day: number, time: DayTime) {
    setDisciplines((current) =>
      current.map((discipline) =>
        discipline.id === id
          ? { ...discipline, times: { ...discipline.times, [day]: { ...discipline.times?.[day], ...time } } }
          : discipline,
      ),
    );
  }

  return (
    <section className="flex w-full min-w-0 flex-1 flex-col gap-4" aria-label="Cadastro de disciplinas">
      <DisciplineForm onAdd={addDiscipline} />
      {disciplines.length === 0 && (
        <p className="text-sm text-muted-foreground">Adicione a primeira disciplina e veja ela entrar na sua semana.</p>
      )}
      <ul className="flex flex-col gap-2">
        <AnimatePresence initial={false} mode="popLayout">
          {disciplines.map((discipline) => (
            <motion.li
              key={discipline.id}
              layout
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
            >
              <DisciplineCard discipline={discipline} onRemove={removeDiscipline} onToggleDay={toggleDay} onChangeTime={changeTime} />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      <Steps.Footer />
    </section>
  );
}
