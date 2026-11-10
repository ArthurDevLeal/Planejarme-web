"use client";

import { DatePicker } from "@/components/ui/date-picker";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { TaskPriority } from "@/schemas/dashboard/forms/task-form-schema";
import { toneAt } from "@/components/dashboard/tarefas/calendario/utils";
import { DISCIPLINE_ICONS, DISCIPLINE_TONE_NAMES } from "@/lib/discipline-appearance";
import { cn } from "@/lib/utils";
import { IconCheck, IconPaperclip } from "@tabler/icons-react";
import { motion } from "motion/react";
import { pillClass } from "./config";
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
      <SelectTrigger id={id} className={`${pillClass} justify-between`}>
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

export function DateInput({
  id,
  value,
  onValueChange,
  onBlur,
  "aria-invalid": ariaInvalid,
}: {
  id: string;
  value?: string;
  onValueChange: (value: string) => void;
  onBlur?: () => void;
  "aria-invalid"?: boolean;
}) {
  return (
    <DatePicker
      id={id}
      value={value ?? ""}
      onValueChange={onValueChange}
      onBlur={onBlur}
      aria-invalid={ariaInvalid}
      className={pillClass}
    />
  );
}

// Prioridade é um status: usa o tom e a tinta de status do design system, nunca cor solta.
const difficulties: { value: TaskPriority; label: string; active: string; dot: string }[] = [
  { value: "low", label: "Baixa", active: "bg-affirmative/12 text-affirmative", dot: "bg-affirmative" },
  { value: "medium", label: "Média", active: "bg-[#F08A00]/14 text-[#9A5300]", dot: "bg-[#F08A00]" },
  { value: "high", label: "Difícil", active: "bg-destructive/12 text-[#C62F35]", dot: "bg-destructive" },
];

export function DifficultyPicker({
  value,
  onChange,
}: {
  value?: TaskPriority;
  onChange: (value: TaskPriority) => void;
}) {
  return (
    <div role="radiogroup" aria-label="Dificuldade" className="flex flex-wrap gap-2">
      {difficulties.map((d) => {
        const checked = value === d.value;
        return (
          <motion.button
            key={d.value}
            type="button"
            role="radio"
            aria-checked={checked}
            whileTap={{ scale: 0.96 }}
            onClick={() => onChange(d.value)}
            className={cn(
              "flex h-11 items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors",
              checked ? d.active : "bg-card text-muted-foreground ring-1 ring-foreground/[0.07] hover:text-foreground",
            )}
          >
            <span className={cn("size-2 rounded-full", d.dot)} aria-hidden />
            {d.label}
          </motion.button>
        );
      })}
    </div>
  );
}

const weekDays = [
  { value: 1, label: "S", name: "Segunda-feira" },
  { value: 2, label: "T", name: "Terça-feira" },
  { value: 3, label: "Q", name: "Quarta-feira" },
  { value: 4, label: "Q", name: "Quinta-feira" },
  { value: 5, label: "S", name: "Sexta-feira" },
  { value: 6, label: "S", name: "Sábado" },
  { value: 0, label: "D", name: "Domingo" },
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
            aria-label={day.name}
            title={day.name}
            whileTap={{ scale: 0.9 }}
            onClick={() => onChange(active ? value.filter((d) => d !== day.value) : [...value, day.value])}
            className={cn(
              "grid size-11 place-items-center rounded-full text-sm font-bold transition-colors",
              active ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground ring-1 ring-foreground/[0.07] hover:text-foreground",
            )}
          >
            {day.label}
          </motion.button>
        );
      })}
    </div>
  );
}

const swatchClass = "grid size-11 place-items-center rounded-full outline-none transition-transform focus-visible:ring-[3px] focus-visible:ring-ring/50";

/** Cor da disciplina: a mesma paleta de pastel do calendário e das pastas. */
export function TonePicker({ value, onChange }: { value: number; onChange: (tone: number) => void }) {
  return (
    <div role="radiogroup" aria-label="Cor da disciplina" className="flex flex-wrap gap-2">
      {DISCIPLINE_TONE_NAMES.map((name, index) => {
        const tone = toneAt(index);
        const checked = value === index;
        return (
          <motion.button key={name} type="button" role="radio" aria-checked={checked} aria-label={name} title={name} whileTap={{ scale: 0.9 }} onClick={() => onChange(index)} className={swatchClass} style={{ backgroundColor: tone.bg, color: tone.ink, boxShadow: checked ? `0 0 0 2px var(--card), 0 0 0 4px ${tone.ink}` : undefined }}>
            {checked && <IconCheck className="size-5" stroke={2.5} aria-hidden />}
          </motion.button>
        );
      })}
    </div>
  );
}

export function IconPicker({ value, tone, onChange }: { value: string; tone: number; onChange: (icon: string) => void }) {
  const ink = toneAt(tone);
  return (
    <div role="radiogroup" aria-label="Ícone da disciplina" className="flex flex-wrap gap-2">
      {DISCIPLINE_ICONS.map(({ key, label, Icon }) => {
        const checked = value === key;
        return (
          <motion.button key={key} type="button" role="radio" aria-checked={checked} aria-label={label} title={label} whileTap={{ scale: 0.9 }} onClick={() => onChange(key)} className={cn(swatchClass, !checked && "bg-card text-muted-foreground ring-1 ring-foreground/[0.07] hover:text-foreground")} style={checked ? { backgroundColor: ink.bg, color: ink.ink } : undefined}>
            <Icon className="size-5" stroke={1.8} aria-hidden />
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
    <label htmlFor={id} className={`${pillClass} flex cursor-pointer items-center justify-between gap-2 bg-input shadow-[inset_0_1px_2px_rgb(20_40_100/0.05)] ring-1 ring-foreground/[0.07] transition-shadow focus-within:ring-[3px] focus-within:ring-ring/50`}>
      <span className={`truncate ${value ? "" : "text-muted-foreground"}`}>
        {value?.name ?? "Selecione o arquivo"}
      </span>
      <IconPaperclip className="size-5 shrink-0 text-muted-foreground" aria-hidden />
      <input id={id} type="file" className="sr-only" onChange={(e) => onChange(e.target.files?.[0])} />
    </label>
  );
}
