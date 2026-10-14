"use client";

import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { TaskPriority } from "@/schemas/dashboard/forms/task-form-schema";
import { IconCalendarClock, IconPointer } from "@tabler/icons-react";
import { motion } from "motion/react";
import type { ComponentProps } from "react";
import { pillClass, spring } from "./config";
import type { DisciplineOption } from "./types";

export function SubjectSelect({
  id,
  value,
  onChange,
  disciplines = [],
  allowGeneral = false,
  generalLabel = "Geral (sem matéria)",
}: {
  id: string;
  value?: string;
  onChange: (value: string) => void;
  disciplines?: DisciplineOption[];
  allowGeneral?: boolean;
  generalLabel?: string;
}) {
  const safeDisciplines = disciplines ?? [];
  const options = allowGeneral
    ? [{ id: "general", name: generalLabel }, ...safeDisciplines]
    : safeDisciplines;

  return (
    <Select
      items={options.map((discipline) => ({
        value: discipline.id,
        label: discipline.name,
      }))}
      value={value ?? (allowGeneral ? "general" : "")}
      onValueChange={(next) => onChange(next ?? "")}
    >
      <SelectTrigger id={id} className={`${pillClass} w-full justify-between`}>
        <SelectValue
          placeholder={allowGeneral ? generalLabel : "Selecione a disciplina"}
        />
      </SelectTrigger>
      <SelectContent>
        {options.map((discipline) => (
          <SelectItem key={discipline.id} value={discipline.id}>
            {discipline.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function DateInput(props: ComponentProps<typeof Input>) {
  return (
    <div className="relative">
      <Input
        {...props}
        type="date"
        className={`${pillClass} w-full [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:size-full [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0`}
      />
      <IconCalendarClock className="pointer-events-none absolute right-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
    </div>
  );
}

const difficulties: { value: TaskPriority; label: string; color: string }[] = [
  { value: "high", label: "Difícil", color: "#ef4444" },
  { value: "medium", label: "Média", color: "#f59e0b" },
  { value: "low", label: "Baixa", color: "#5faf55" },
];

export function DifficultyPicker({
  value,
  onChange,
}: {
  value?: TaskPriority;
  onChange: (value: TaskPriority) => void;
}) {
  return (
    <div className="flex gap-3">
      <div className="flex flex-col gap-2 rounded-full bg-primary-foreground/80 p-1">
        {difficulties.map((d) => (
          <button
            key={d.value}
            type="button"
            aria-label={d.label}
            onClick={() => onChange(d.value)}
            className="relative size-8 rounded-full"
          >
            {value === d.value && (
              <motion.span
                layoutId="difficulty-knob"
                initial={false}
                animate={{ backgroundColor: d.color }}
                transition={spring}
                className="absolute inset-0 rounded-full"
              />
            )}
          </button>
        ))}
      </div>
      <div className="flex flex-col gap-2 py-1">
        {difficulties.map((d) => (
          <button
            key={d.value}
            type="button"
            onClick={() => onChange(d.value)}
            className="flex h-8 items-center text-sm"
          >
            {d.label}
          </button>
        ))}
      </div>
    </div>
  );
}

const weekDays = [
  { value: 1, label: "S" },
  { value: 2, label: "T" },
  { value: 3, label: "Q" },
  { value: 4, label: "Q" },
  { value: 5, label: "S" },
  { value: 6, label: "S" },
  { value: 0, label: "D" },
];

export function WeekdayPicker({
  value = [],
  onChange,
}: {
  value?: number[];
  onChange: (days: number[]) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {weekDays.map((day) => {
        const active = value.includes(day.value);
        return (
          <motion.button
            key={day.value}
            type="button"
            aria-pressed={active}
            whileTap={{ scale: 0.9 }}
            onClick={() => onChange(active ? value.filter((d) => d !== day.value) : [...value, day.value])}
            className={`grid size-10 place-items-center rounded-full text-lg font-extrabold transition-colors ${
              active
                ? "bg-primary-foreground text-foreground/70"
                : "bg-primary-foreground/20 text-primary-foreground/50"
            }`}
          >
            {day.label}
          </motion.button>
        );
      })}
    </div>
  );
}

export function FileInput({
  id,
  value,
  onChange,
}: {
  id: string;
  value?: File;
  onChange: (file: File | undefined) => void;
}) {
  return (
    <label htmlFor={id} className={`${pillClass} flex cursor-pointer items-center justify-between gap-2`}>
      <span className={`truncate ${value ? "" : "text-muted-foreground"}`}>
        {value?.name ?? "Selecione o arquivo"}
      </span>
      <IconPointer className="size-5 shrink-0 text-muted-foreground" />
      <input id={id} type="file" className="sr-only" onChange={(e) => onChange(e.target.files?.[0])} />
    </label>
  );
}
