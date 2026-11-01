"use client";

import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import type { ReactNode } from "react";

/** Label + controle + erro, no padrão dos formulários do projeto. */
export function SettingsField({
  label,
  htmlFor,
  error,
  hint,
  children,
}: {
  label: string;
  htmlFor?: string;
  error?: string | null;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <Field data-invalid={Boolean(error)} className="gap-1.5">
      <FieldLabel htmlFor={htmlFor} className="text-sm font-medium">
        {label}
      </FieldLabel>
      {children}
      {hint && !error && <FieldDescription>{hint}</FieldDescription>}
      {error && <FieldError errors={[{ message: error }]} />}
    </Field>
  );
}
