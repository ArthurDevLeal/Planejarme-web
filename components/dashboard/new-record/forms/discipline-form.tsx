"use client";

import { useState } from "react";
import { useRecordIntegration } from "../integration";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import type { CreateDisciplineInput } from "@/schemas/dashboard/discipline-schema";
import { DisciplineFormSchema, type DisciplineFormValues, type DaySchedule } from "@/schemas/dashboard/forms/discipline-form-schema";
import { Form, Field as FormischField, SubmitHandler, useForm } from "@formisch/react";
import { pillClass } from "../config";
import { WeekdayPicker } from "../controls";
import { NewRecordField } from "../field";
import { NewRecordShell } from "../shell";
import { addHoursToTime } from "../form-helpers";
import { IconClock, IconSchoolFilled } from "@tabler/icons-react";
import { AnimatePresence, motion } from "motion/react";

const DAY_NAMES = ["Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado"];

interface DayScheduleItem {
  dayOfWeek: number;
  hasSchedule: boolean;
  startTime: string;
  durationHours: number;
}

export function DisciplineForm({ onClose, onBack }: { onClose: () => void; onBack?: () => void }) {
  const integration = useRecordIntegration();
  const form = useForm({ schema: DisciplineFormSchema, initialInput: { days: [] } });

  const [step, setStep] = useState<1 | 2>(1);
  const [step1Data, setStep1Data] = useState<DisciplineFormValues | null>(null);

  // Estados dos horários por dia no Passo 2
  const [daySchedules, setDaySchedules] = useState<DayScheduleItem[]>([]);
  const [scheduleErrors, setScheduleErrors] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Avança para o Passo 2 ao validar os dados iniciais
  const handleStep1Submit: SubmitHandler<typeof DisciplineFormSchema> = (values) => {
    setStep1Data(values);
    // Inicializa horários para cada dia selecionado
    setDaySchedules(
      values.days.map((dayOfWeek) => ({
        dayOfWeek,
        hasSchedule: true,
        startTime: "08:00",
        durationHours: 2,
      })),
    );
    setScheduleErrors(null);
    setStep(2);
  };

  function updateDaySchedule(dayOfWeek: number, patch: Partial<DayScheduleItem>) {
    setDaySchedules((prev) =>
      prev.map((item) => (item.dayOfWeek === dayOfWeek ? { ...item, ...patch } : item)),
    );
    setScheduleErrors(null);
  }

  function copyFirstDayToAll() {
    if (daySchedules.length < 2) return;
    const first = daySchedules[0];
    setDaySchedules((prev) =>
      prev.map((item) => ({
        ...item,
        hasSchedule: first.hasSchedule,
        startTime: first.startTime,
        durationHours: first.durationHours,
      })),
    );
    toast.add({
      type: "success",
      title: "Horários replicados",
      description: `O horário de ${DAY_NAMES[first.dayOfWeek]} foi copiado para todos os dias.`,
    });
  }

  // Salva a disciplina com ou sem horários definidos
  async function handleFinalSave(withSchedule: boolean) {
    if (!step1Data) return;

    if (withSchedule) {
      const invalid = daySchedules.some(
        (d) => d.hasSchedule && (!d.startTime || !/^\d{2}:\d{2}$/.test(d.startTime)),
      );
      if (invalid) {
        setScheduleErrors("Informe um horário válido (HH:mm) para os dias com horário ativado.");
        return;
      }
    }

    const schedulesPayload: DaySchedule[] = withSchedule
      ? daySchedules.map((d) => ({
          dayOfWeek: d.dayOfWeek,
          startTime: d.hasSchedule ? d.startTime : null,
          durationHours: d.hasSchedule ? d.durationHours : undefined,
          endTime: d.hasSchedule ? addHoursToTime(d.startTime, d.durationHours) : null,
        }))
      : daySchedules.map((d) => ({
          dayOfWeek: d.dayOfWeek,
          startTime: null,
          endTime: null,
        }));

    const finalDays = daySchedules.map((d) => d.dayOfWeek);

    const payload: DisciplineFormValues = {
      name: step1Data.name.trim(),
      workloadHours: step1Data.workloadHours,
      days: finalDays,
      schedules: schedulesPayload,
    };

    setIsSubmitting(true);
    try {
      if (integration) {
        const ok = await integration.createDiscipline(payload);
        if (ok) {
          onClose();
        }
        return;
      }

      const { days, schedules, ...discipline } = payload;
      const apiPayload: Omit<CreateDisciplineInput, "userId"> = {
        ...discipline,
        schedules: schedules?.map((s) => ({
          dayOfWeek: s.dayOfWeek,
          startTime: s.startTime ?? null,
          endTime: s.endTime ?? null,
        })),
      };
      console.info("create discipline with per-day schedule", apiPayload, days);
      toast.add({
        title: "Disciplina adicionada!",
        description: withSchedule ? "Horários das aulas salvos na sua grade." : "Ela já aparece na sua grade.",
      });
      onClose();
    } catch {
      toast.add({
        type: "error",
        title: "Erro ao adicionar disciplina",
        description: "Não foi possível cadastrar a disciplina. Tente novamente.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  const isSaving = isSubmitting || Boolean(integration?.isSaving);

  return (
    <AnimatePresence mode="wait" initial={false}>
      {step === 1 ? (
        <motion.div
          key="step-1"
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -12 }}
          transition={{ duration: 0.2 }}
        >
          <Form of={form} onSubmit={handleStep1Submit} className="flex flex-col gap-2">
            <fieldset disabled={isSaving} className="contents">
              <NewRecordShell
                id="discipline"
                onBack={onBack}
                submitLabel="Próximo: Definir horários"
                submitIcon={IconClock}
              >
                <FormischField of={form} path={["name"]}>
                  {(field) => (
                    <NewRecordField label="Nome da disciplina" htmlFor="discipline-name" errors={field.errors}>
                      <Input
                        {...field.props}
                        id="discipline-name"
                        value={field.input ?? ""}
                        aria-invalid={field.errors !== null}
                        placeholder="Digite o nome da disciplina aqui..."
                        className={pillClass}
                      />
                    </NewRecordField>
                  )}
                </FormischField>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <FormischField of={form} path={["workloadHours"]}>
                    {(field) => (
                      <NewRecordField label="Carga horária total" htmlFor="discipline-workload" errors={field.errors}>
                        <Input
                          {...field.props}
                          id="discipline-workload"
                          inputMode="numeric"
                          value={field.input ?? ""}
                          aria-invalid={field.errors !== null}
                          placeholder="Digite as horas aqui..."
                          className={pillClass}
                        />
                      </NewRecordField>
                    )}
                  </FormischField>
                </div>

                <FormischField of={form} path={["days"]}>
                  {(field) => (
                    <NewRecordField label="Selecionar os dias" errors={field.errors}>
                      <WeekdayPicker value={field.input} onChange={field.onChange} />
                    </NewRecordField>
                  )}
                </FormischField>
              </NewRecordShell>
            </fieldset>
          </Form>
        </motion.div>
      ) : (
        <motion.div
          key="step-2"
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 12 }}
          transition={{ duration: 0.2 }}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleFinalSave(true);
            }}
            className="flex flex-col gap-2"
          >
            <fieldset disabled={isSaving} className="contents">
              <NewRecordShell
                id="schedule"
                title="Horários das aulas"
                onBack={() => setStep(1)}
                submitLabel="Adicionar disciplina"
                submitIcon={IconSchoolFilled}
                isSubmitting={isSaving}
                secondaryAction={
                  <Button
                    type="button"
                    variant="ghost"
                    disabled={isSaving}
                    onClick={() => void handleFinalSave(false)}
                    className="h-10 w-full rounded-full text-xs text-muted-foreground hover:text-foreground"
                  >
                    Pular horários e salvar apenas os dias
                  </Button>
                }
              >
                {/* Nome da disciplina definido no Passo 1 */}
                <NewRecordField label="Disciplina" htmlFor="schedule-discipline">
                  <Input
                    id="schedule-discipline"
                    value={step1Data?.name ?? ""}
                    disabled
                    className={pillClass}
                  />
                </NewRecordField>

                {/* Lista de dias para configurar horário individualmente */}
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-primary-foreground">
                      Horários por dia de aula
                    </span>
                    {daySchedules.length > 1 && (
                      <button
                        type="button"
                        onClick={copyFirstDayToAll}
                        className="text-xs font-medium text-primary-foreground/80 hover:text-primary-foreground underline underline-offset-2"
                      >
                        Copiar horário do 1º dia para todos
                      </button>
                    )}
                  </div>

                  {scheduleErrors && (
                    <p className="text-xs text-destructive bg-destructive/10 rounded-xl px-3 py-2 font-medium">
                      {scheduleErrors}
                    </p>
                  )}

                  {daySchedules.map((day) => {
                    const computedEnd = addHoursToTime(day.startTime, day.durationHours);
                    return (
                      <div
                        key={day.dayOfWeek}
                        className="rounded-2xl bg-primary-foreground/70 p-4 text-foreground flex flex-col gap-3 transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-sm">
                              {DAY_NAMES[day.dayOfWeek]}
                            </span>
                            {day.hasSchedule && (
                              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
                                {day.startTime} – {computedEnd} ({day.durationHours}h)
                              </span>
                            )}
                          </div>
                          <label className="flex items-center gap-1.5 text-xs text-muted-foreground cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={day.hasSchedule}
                              onChange={(e) =>
                                updateDaySchedule(day.dayOfWeek, { hasSchedule: e.target.checked })
                              }
                              className="size-3.5 accent-primary rounded"
                            />
                            <span>Definir horário</span>
                          </label>
                        </div>

                        {day.hasSchedule && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                            <div>
                              <label className="text-xs font-medium text-muted-foreground mb-1 block">
                                Horário inicial
                              </label>
                              <Input
                                type="time"
                                step={300}
                                value={day.startTime}
                                onChange={(e) =>
                                  updateDaySchedule(day.dayOfWeek, { startTime: e.target.value })
                                }
                                className="h-10 rounded-xl border-none bg-background px-3 text-xs text-foreground focus-visible:ring-1"
                              />
                            </div>
                            <div>
                              <label className="text-xs font-medium text-muted-foreground mb-1 block">
                                Duração em horas
                              </label>
                              <Input
                                type="number"
                                min={1}
                                max={12}
                                step={1}
                                value={day.durationHours}
                                onChange={(e) =>
                                  updateDaySchedule(day.dayOfWeek, {
                                    durationHours: Number(e.target.value) || 1,
                                  })
                                }
                                className="h-10 rounded-xl border-none bg-background px-3 text-xs text-foreground focus-visible:ring-1"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </NewRecordShell>
            </fieldset>
          </form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
