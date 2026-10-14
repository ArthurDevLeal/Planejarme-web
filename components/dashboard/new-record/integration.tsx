"use client";
import { createContext, useContext } from "react";
import type { TaskFormValues } from "@/schemas/dashboard/forms/task-form-schema";
import type { EvaluationFormValues } from "@/schemas/dashboard/forms/evaluation-form-schema";
import type { DisciplineFormValues } from "@/schemas/dashboard/forms/discipline-form-schema";
import type { CalendarEventFormOutput } from "@/schemas/dashboard/forms/event-form-schema";
import type { ScheduleFormValues } from "@/schemas/dashboard/forms/schedule-form-schema";
import type { AbsenceFormValues } from "@/schemas/dashboard/forms/absence-form-schema";

export const RecordIntegrationContext = createContext<{
  isSaving: boolean;
  createTask: (values: TaskFormValues) => Promise<boolean>;
  createEvaluation: (values: EvaluationFormValues) => Promise<boolean>;
  createDiscipline: (values: DisciplineFormValues) => Promise<boolean>;
  createCalendarEvent?: (values: CalendarEventFormOutput) => Promise<boolean>;
  updateSchedule?: (values: ScheduleFormValues) => Promise<boolean>;
  createAbsence?: (values: AbsenceFormValues) => Promise<boolean>;
} | null>(null);
export const useRecordIntegration = () => useContext(RecordIntegrationContext);
