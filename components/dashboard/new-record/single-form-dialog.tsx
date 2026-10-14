"use client";

import { useState } from "react";
import { NewRecordContent, NewRecordRoot, NewRecordTrigger } from "./forms/dialog";
import type { SingleRecordType } from "./config";
import type { DisciplineOption } from "./types";
import type { CalendarFormExtras } from "./forms/calendar-form";
import type { ScheduleFormExtras } from "./forms/schedule-form";

interface NewRecordSingleFormDialogProps {
  type: SingleRecordType;
  disciplines: DisciplineOption[];
  triggerLabel?: string;
  triggerClassName?: string;
  hideTrigger?: boolean;
  disabled?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  calendar?: CalendarFormExtras;
  schedule?: ScheduleFormExtras;
  title: string;
  description: string;
}

export function NewRecordSingleFormDialog({
  type,
  disciplines,
  triggerLabel,
  triggerClassName,
  hideTrigger = false,
  disabled = false,
  open: controlledOpen,
  onOpenChange,
  calendar,
  schedule,
  title,
  description,
}: NewRecordSingleFormDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen ?? internalOpen;

  function handleOpenChange(nextOpen: boolean) {
    if (disabled && nextOpen) return;
    if (controlledOpen === undefined) setInternalOpen(nextOpen);
    onOpenChange?.(nextOpen);
  }

  return (
    <NewRecordRoot open={open} onOpenChange={handleOpenChange}>
      {!hideTrigger && (
        <NewRecordTrigger
          label={triggerLabel}
          className={triggerClassName}
          disabled={disabled}
        />
      )}
      <NewRecordContent
        mode="single-form"
        type={type}
        onClose={() => handleOpenChange(false)}
        disciplines={disciplines}
        title={title}
        description={description}
        calendar={calendar}
        schedule={schedule}
      />
    </NewRecordRoot>
  );
}
