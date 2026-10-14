import { DateInput, DifficultyPicker, FileInput, SubjectSelect, WeekdayPicker } from "./controls";
import { NewRecordField } from "./field";
import { NewRecordContent, NewRecordRoot, NewRecordTrigger } from "./forms/dialog";
import { DisciplineForm } from "./forms/discipline-form";
import { EvaluationForm } from "./forms/evaluation-form";
import { MaterialForm } from "./forms/material-form";
import { AbsenceForm } from "./forms/absence-form";
import { ShortcutForm } from "./forms/shortcut-form";
import { TaskForm } from "./forms/task-form";
import { CalendarForm } from "./forms/calendar-form";
import { NewRecordPicker } from "./picker";
import { NewRecordShell } from "./shell";
import { NewRecordSingleFormDialog } from "./single-form-dialog";

export type { DisciplineOption } from "./types";
export type { CalendarFormExtras } from "./forms/calendar-form";
export type { ScheduleFormExtras } from "./forms/schedule-form";
export type { RecordType, SingleRecordType } from "./config";

export const NewRecord = {
  Root: NewRecordRoot,
  Trigger: NewRecordTrigger,
  Content: NewRecordContent,
  SingleFormDialog: NewRecordSingleFormDialog,
  Picker: NewRecordPicker,
  Shell: NewRecordShell,
  Field: NewRecordField,
  Controls: { SubjectSelect, DateInput, DifficultyPicker, WeekdayPicker, FileInput },
  Forms: {
    Task: TaskForm,
    Evaluation: EvaluationForm,
    Discipline: DisciplineForm,
    Material: MaterialForm,
    Absence: AbsenceForm,
    Shortcut: ShortcutForm,
    Calendar: CalendarForm,
  },
};
