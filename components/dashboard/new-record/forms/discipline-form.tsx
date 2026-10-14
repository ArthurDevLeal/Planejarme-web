"use client";

import { useState } from "react";
import { useRecordIntegration } from "../integration";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import type { CreateDisciplineInput } from "@/schemas/dashboard/discipline-schema";
import { DisciplineFormSchema, type DisciplineFormValues } from "@/schemas/dashboard/forms/discipline-form-schema";
import { Form, Field as FormischField, SubmitHandler, useForm } from "@formisch/react";
import { pillClass } from "../config";
import { WeekdayPicker } from "../controls";
import { NewRecordField } from "../field";
import { NewRecordShell } from "../shell";
import { addHoursToTime } from "../form-helpers";
import { IconClock, IconSchoolFilled } from "@tabler/icons-react";
import { AnimatePresence, motion } from "motion/react";

export function DisciplineForm({ onClose, onBack }: { onClose: () => void; onBack?: () => void }) {
  const integration = useRecordIntegration();
  const form = useForm({ schema: DisciplineFormSchema, initialInput: { days: [] } });

  const [step, setStep] = useState<1 | 2>(1);
  const [step1Data, setStep1Data] = useState<DisciplineFormValues | null>(null);

  // Estados do Passo 2 (Horário da aula)
  const [scheduleDays, setScheduleDays] = useState<number[]>([]);
  const [startTime, setStartTime] = useState("08:00");
  const [durationHours, setDurationHours] = useState(2);
  const [daysError, setDaysError] = useState<string[] | null>(null);
  const [startTimeError, setStartTimeError] = useState<string[] | null>(null);
  const [durationError, setDurationError] = useState<string[] | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Avança para o Passo 2 ao validar os dados iniciais
  const handleStep1Submit: SubmitHandler<typeof DisciplineFormSchema> = (values) => {
    setStep1Data(values);
    setScheduleDays(values.days);
    setStep(2);
  };

  // Salva a disciplina com ou sem horários definidos
  async function handleFinalSave(withSchedule: boolean) {
    if (!step1Data) return;

    if (withSchedule) {
      let hasError = false;
      if (!scheduleDays || scheduleDays.length === 0) {
        setDaysError(["Selecione ao menos um dia para a aula"]);
        hasError = true;
      }
      if (!startTime || !/^\d{2}:\d{2}$/.test(startTime)) {
        setStartTimeError(["Informe um horário válido no formato HH:mm"]);
        hasError = true;
      }
      if (!durationHours || durationHours < 1) {
        setDurationError(["A duração deve ser de pelo menos 1 hora"]);
        hasError = true;
      }
      if (hasError) return;
    }

    const finalDays = withSchedule ? scheduleDays : step1Data.days;
    const computedEndTime = withSchedule ? addHoursToTime(startTime, durationHours) : undefined;
    const finalStartTime = withSchedule ? startTime : undefined;

    const payload: DisciplineFormValues = {
      name: step1Data.name.trim(),
      workloadHours: step1Data.workloadHours,
      days: finalDays,
      startTime: finalStartTime,
      endTime: computedEndTime,
      durationHours: withSchedule ? durationHours : undefined,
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

      const { days, startTime: st, endTime: et, durationHours: dh, ...discipline } = payload;
      const apiPayload: Omit<CreateDisciplineInput, "userId"> = {
        ...discipline,
        startTime: st,
        endTime: et,
      };
      console.info("create discipline with schedule", apiPayload, days);
      toast.add({
        title: "Disciplina adicionada!",
        description: withSchedule ? "Horários salvos na sua grade." : "Ela já aparece na sua grade.",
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

  const computedEndTime = addHoursToTime(startTime, durationHours);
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
                title="Horário da aula"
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
                    Pular horário e salvar apenas os dias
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

                {/* Dias da aula selecionados no Passo 1 (ajustáveis se necessário) */}
                <NewRecordField label="Dias da aula" errors={daysError}>
                  <WeekdayPicker
                    value={scheduleDays}
                    onChange={(days) => {
                      setScheduleDays(days);
                      if (days.length > 0) setDaysError(null);
                    }}
                  />
                </NewRecordField>

                {/* Horário inicial */}
                <NewRecordField label="Horário inicial" htmlFor="schedule-start" errors={startTimeError}>
                  <Input
                    id="schedule-start"
                    type="time"
                    step={300}
                    value={startTime}
                    onChange={(e) => {
                      setStartTime(e.target.value);
                      if (e.target.value) setStartTimeError(null);
                    }}
                    className={pillClass}
                  />
                </NewRecordField>

                {/* Duração em horas */}
                <NewRecordField label="Duração em horas" htmlFor="schedule-duration" errors={durationError}>
                  <Input
                    id="schedule-duration"
                    type="number"
                    min={1}
                    max={12}
                    step={1}
                    value={durationHours}
                    onChange={(e) => {
                      const val = Number(e.target.value) || 1;
                      setDurationHours(val);
                      if (val >= 1) setDurationError(null);
                    }}
                    className={pillClass}
                  />
                </NewRecordField>

                {/* Resumo visual do horário */}
                <div className="flex items-center justify-between rounded-2xl bg-primary-foreground/70 px-4 py-3 text-xs text-foreground">
                  <span className="font-medium text-muted-foreground">Previsão das aulas:</span>
                  <span className="font-semibold text-foreground">
                    {startTime} – {computedEndTime} ({durationHours}h)
                  </span>
                </div>
              </NewRecordShell>
            </fieldset>
          </form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
