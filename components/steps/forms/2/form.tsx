"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { IconCirclePlus, IconClock, IconChevronDown, IconChevronUp } from "@tabler/icons-react";
import { addHoursToTime } from "@/components/dashboard/new-record/form-helpers";
import { weekDays } from "./types";

const DAY_NAMES = [
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
  "Domingo",
];

// Mapeia índice visual [S, T, Q, Q, S, S, D] (0 a 6) para dayOfWeek do banco (1 a 6, 0)
const uiIndexToDayOfWeek = (idx: number): number => (idx === 6 ? 0 : idx + 1);

export interface Step2DaySchedule {
  uiIndex: number;
  dayOfWeek: number;
  hasSchedule: boolean;
  startTime: string;
  durationHours: number;
}

export interface DisciplineFormProps {
  onAdd: (discipline: {
    name: string;
    hours: string;
    days: number[];
    schedules?: { dayOfWeek: number; startTime?: string | null; endTime?: string | null }[];
  }) => void;
  isSaving?: boolean;
}

export function DisciplineForm({ onAdd, isSaving = false }: DisciplineFormProps) {
  const [name, setName] = useState("");
  const [hours, setHours] = useState("");
  const [nameError, setNameError] = useState<string | null>(null);
  const [hoursError, setHoursError] = useState<string | null>(null);

  // Dias selecionados (padrão inicial: Seg e Qua = índices 0 e 2)
  const [selectedDays, setSelectedDays] = useState<number[]>([0, 2]);

  // Modo de horários por dia (opcional)
  const [showScheduleConfig, setShowScheduleConfig] = useState(false);
  const [daySchedules, setDaySchedules] = useState<Record<number, { hasSchedule: boolean; startTime: string; durationHours: number }>>({
    0: { hasSchedule: true, startTime: "08:00", durationHours: 2 },
    1: { hasSchedule: true, startTime: "08:00", durationHours: 2 },
    2: { hasSchedule: true, startTime: "08:00", durationHours: 2 },
    3: { hasSchedule: true, startTime: "08:00", durationHours: 2 },
    4: { hasSchedule: true, startTime: "08:00", durationHours: 2 },
    5: { hasSchedule: true, startTime: "08:00", durationHours: 2 },
    6: { hasSchedule: true, startTime: "08:00", durationHours: 2 },
  });

  function toggleDay(index: number) {
    setSelectedDays((prev) =>
      prev.includes(index) ? prev.filter((d) => d !== index) : [...prev, index].sort((a, b) => a - b),
    );
  }

  function updateDaySchedule(uiIndex: number, patch: Partial<{ hasSchedule: boolean; startTime: string; durationHours: number }>) {
    setDaySchedules((prev) => ({
      ...prev,
      [uiIndex]: { ...prev[uiIndex], ...patch },
    }));
  }

  function copyFirstDayToAll() {
    if (selectedDays.length < 2) return;
    const firstIdx = selectedDays[0];
    const first = daySchedules[firstIdx];
    if (!first) return;

    setDaySchedules((prev) => {
      const next = { ...prev };
      for (const idx of selectedDays) {
        next[idx] = {
          hasSchedule: first.hasSchedule,
          startTime: first.startTime,
          durationHours: first.durationHours,
        };
      }
      return next;
    });
  }

  function handleSubmit(withSchedules: boolean) {
    let hasError = false;
    if (!name.trim()) {
      setNameError("Digite o nome da disciplina.");
      hasError = true;
    } else {
      setNameError(null);
    }

    if (!hours.trim()) {
      setHoursError("Digite a carga horária.");
      hasError = true;
    } else {
      setHoursError(null);
    }

    if (hasError) return;

    const daysToSave = selectedDays.length > 0 ? selectedDays : [0, 2];

    const schedulesToSave = withSchedules
      ? daysToSave.map((uiIdx) => {
          const config = daySchedules[uiIdx];
          const dow = uiIndexToDayOfWeek(uiIdx);
          const hasTime = config?.hasSchedule && config?.startTime;
          return {
            dayOfWeek: dow,
            startTime: hasTime ? config.startTime : null,
            endTime: hasTime ? addHoursToTime(config.startTime, config.durationHours) : null,
          };
        })
      : undefined;

    onAdd({
      name: name.trim(),
      hours: hours.trim(),
      days: daysToSave,
      schedules: schedulesToSave,
    });

    // Limpa campos
    setName("");
    setHours("");
    setShowScheduleConfig(false);
  }

  return (
    <div className="flex w-full min-w-0 flex-col gap-3 rounded-2xl bg-card/60 p-4 border border-border/40">
      <div className="flex w-full min-w-0 flex-col items-stretch gap-3 sm:flex-row sm:items-end sm:gap-4">
        <Field data-invalid={nameError !== null} className="flex flex-1 flex-col gap-1.5">
          <FieldLabel htmlFor="discipline-name" className="text-xs font-medium">
            Nome da disciplina
          </FieldLabel>
          <Input
            id="discipline-name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (e.target.value.trim()) setNameError(null);
            }}
            aria-invalid={nameError !== null}
            placeholder="Digite o nome aqui..."
            className="h-10 rounded-2xl border-none px-4 text-xs"
          />
          {nameError && <FieldError errors={[{ message: nameError }]} />}
        </Field>

        <Field data-invalid={hoursError !== null} className="flex w-full sm:w-36 flex-col gap-1.5">
          <FieldLabel htmlFor="discipline-hours" className="text-xs font-medium">
            Carga horária
          </FieldLabel>
          <Input
            id="discipline-hours"
            value={hours}
            onChange={(e) => {
              setHours(e.target.value);
              if (e.target.value.trim()) setHoursError(null);
            }}
            aria-invalid={hoursError !== null}
            placeholder="Ex: 60hrs"
            className="h-10 rounded-2xl border-none px-4 text-xs"
          />
          {hoursError && <FieldError errors={[{ message: hoursError }]} />}
        </Field>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowScheduleConfig((prev) => !prev)}
            className="h-10 rounded-2xl text-xs gap-1.5 px-3 border-border/60"
          >
            <IconClock className="size-4 text-primary" />
            <span className="hidden sm:inline">Definir horários</span>
            {showScheduleConfig ? <IconChevronUp className="size-3.5" /> : <IconChevronDown className="size-3.5" />}
          </Button>

          <Button
            type="button"
            size="icon-lg"
            disabled={isSaving}
            aria-label="Adicionar disciplina"
            onClick={() => handleSubmit(showScheduleConfig)}
            className="size-10 rounded-full"
          >
            <IconCirclePlus className="size-5" />
          </Button>
        </div>
      </div>

      {/* Seleção dos dias da semana */}
      <div className="flex flex-col gap-1.5 pt-1">
        <span className="text-[11px] font-medium text-muted-foreground">
          Dias da aula na semana:
        </span>
        <div className="flex flex-wrap gap-1.5">
          {weekDays.map((day, index) => {
            const isSelected = selectedDays.includes(index);
            return (
              <button
                key={`step2-day-${index}`}
                type="button"
                onClick={() => toggleDay(index)}
                className={cn(
                  "flex size-9 items-center justify-center rounded-lg text-xs font-bold transition-colors",
                  isSelected
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-muted-foreground/20 text-muted-foreground hover:bg-muted-foreground/30",
                )}
              >
                {day}
              </button>
            );
          })}
        </div>
      </div>

      {/* Painel expansível de definição de horários por dia (opcional) */}
      {showScheduleConfig && (
        <div className="mt-2 flex flex-col gap-3 rounded-xl border border-dashed border-border/80 bg-background/50 p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-foreground">
              Horários de cada dia (opcional):
            </span>
            {selectedDays.length > 1 && (
              <button
                type="button"
                onClick={copyFirstDayToAll}
                className="text-[11px] font-medium text-primary hover:underline"
              >
                Copiar horário do 1º dia para todos
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {selectedDays.map((uiIdx) => {
              const config = daySchedules[uiIdx] ?? { hasSchedule: true, startTime: "08:00", durationHours: 2 };
              const computedEnd = addHoursToTime(config.startTime, config.durationHours);

              return (
                <div
                  key={`day-config-${uiIdx}`}
                  className="flex flex-col gap-2 rounded-xl bg-card p-3 border border-border/50 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-foreground">
                      {DAY_NAMES[uiIdx]}
                    </span>
                    <label className="flex items-center gap-1.5 text-muted-foreground cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={config.hasSchedule}
                        onChange={(e) =>
                          updateDaySchedule(uiIdx, { hasSchedule: e.target.checked })
                        }
                        className="size-3.5 accent-primary rounded"
                      />
                      <span>Definir</span>
                    </label>
                  </div>

                  {config.hasSchedule && (
                    <div className="flex items-center gap-2">
                      <div className="flex-1">
                        <label className="text-[10px] text-muted-foreground block mb-0.5">Início</label>
                        <Input
                          type="time"
                          step={300}
                          value={config.startTime}
                          onChange={(e) =>
                            updateDaySchedule(uiIdx, { startTime: e.target.value })
                          }
                          className="h-8 rounded-lg text-xs px-2"
                        />
                      </div>
                      <div className="w-20">
                        <label className="text-[10px] text-muted-foreground block mb-0.5">Duração</label>
                        <Input
                          type="number"
                          min={1}
                          max={12}
                          value={config.durationHours}
                          onChange={(e) =>
                            updateDaySchedule(uiIdx, { durationHours: Number(e.target.value) || 1 })
                          }
                          className="h-8 rounded-lg text-xs px-2"
                        />
                      </div>
                    </div>
                  )}

                  {config.hasSchedule && (
                    <div className="text-[10px] font-medium text-primary">
                      {config.startTime} – {computedEnd} ({config.durationHours}h)
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <Button
              type="button"
              size="sm"
              disabled={isSaving}
              onClick={() => handleSubmit(true)}
              className="h-8 rounded-xl text-xs"
            >
              Adicionar com horários
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
