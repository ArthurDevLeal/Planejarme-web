import * as v from "valibot";

export const CALENDAR_EVENT_KINDS = ["task", "evaluation", "class"] as const;

/** Mesmos valores usados pelo DifficultyPicker do TaskForm. */
export const CALENDAR_EVENT_PRIORITIES = ["low", "medium", "high"] as const;

export const CalendarEventFormSchema = v.object({
  title: v.pipe(
    v.string("Informe o título."),
    v.trim(),
    v.nonEmpty("Informe o título."),
    v.maxLength(100, "O título pode ter no máximo 100 caracteres."),
  ),
  kind: v.picklist(CALENDAR_EVENT_KINDS, "Selecione o tipo."),
  disciplineId: v.pipe(v.string("Selecione a disciplina."), v.nonEmpty("Selecione a disciplina.")),
  date: v.pipe(v.string("Informe a data."), v.nonEmpty("Informe a data.")),
  time: v.pipe(
    v.string("Informe o horário."),
    v.nonEmpty("Informe o horário."),
    v.regex(/^\d{2}:\d{2}$/, "Informe um horário válido."),
  ),
  priority: v.picklist(CALENDAR_EVENT_PRIORITIES, "Selecione a dificuldade."),
});

export type CalendarEventFormInput = v.InferInput<typeof CalendarEventFormSchema>;
export type CalendarEventFormOutput = v.InferOutput<typeof CalendarEventFormSchema>;