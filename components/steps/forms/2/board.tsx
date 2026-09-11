"use client";

import { useState } from "react";
import { DisciplineCard } from "./card";
import { DisciplineForm } from "./form";
import type { Discipline } from "./types";
import { Steps } from "../..";

const defaultDisciplines: Discipline[] = [
  { id: "discipline-1", name: "Nome da disciplina", hours: "X Horas", days: [0, 4] },
  { id: "discipline-2", name: "Nome da disciplina", hours: "X Horas", days: [0, 4] },
  { id: "discipline-3", name: "Nome da disciplina", hours: "X Horas", days: [0, 4] },
  { id: "discipline-4", name: "Nome da disciplina", hours: "X Horas", days: [0, 4] },
];

export function DisciplineBoard() {
  const [disciplines, setDisciplines] = useState(defaultDisciplines);

  function addDiscipline(values: { name: string; hours: string }) {
    setDisciplines((current) => [...current, { ...values, id: crypto.randomUUID(), days: [0, 4] }]);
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

  return (
    <section className="flex w-full flex-col gap-5 max-w-200" aria-label="Cadastro de disciplinas">
      <DisciplineForm onAdd={addDiscipline} />
      <div className="grid w-full grid-cols-1 gap-5 sm:grid-cols-2">
        {disciplines.map((discipline) => (
          <DisciplineCard
            key={discipline.id}
            discipline={discipline}
            onRemove={removeDiscipline}
            onToggleDay={toggleDay}
          />
        ))}
      </div>
      <Steps.Footer />
    </section>
  );
}
