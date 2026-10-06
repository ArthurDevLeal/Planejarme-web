"use client";

import { useState } from "react";
import { NewRecordContent, NewRecordRoot, NewRecordTrigger } from "./forms/dialog";
import type { SingleRecordType } from "./config";
import type { DisciplineOption } from "./types";

interface NewRecordSingleFormDialogProps {
  type: SingleRecordType;
  disciplines: DisciplineOption[];
  triggerLabel: string;
  triggerClassName?: string;
  title: string;
  description: string;
}

export function NewRecordSingleFormDialog({
  type,
  disciplines,
  triggerLabel,
  triggerClassName,
  title,
  description,
}: NewRecordSingleFormDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <NewRecordRoot open={open} onOpenChange={setOpen}>
      <NewRecordTrigger label={triggerLabel} className={triggerClassName} />
      <NewRecordContent
        mode="single-form"
        type={type}
        onClose={() => setOpen(false)}
        disciplines={disciplines}
        title={title}
        description={description}
      />
    </NewRecordRoot>
  );
}
