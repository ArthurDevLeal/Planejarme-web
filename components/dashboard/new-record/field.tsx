"use client";

import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import type { ReactNode } from "react";
import { labelClass } from "./config";

/** Label + controle + erros, no estilo do formulário. */
export function NewRecordField({
  label,
  htmlFor,
  errors = null,
  children,
}: {
  label: string;
  htmlFor?: string;
  errors?: readonly string[] | null;
  children: ReactNode;
}) {
  return (
    <Field data-invalid={errors !== null} className="gap-1.5">
      <FieldLabel htmlFor={htmlFor} className={labelClass}>
        {label}
      </FieldLabel>
      {children}
      {errors && <FieldError errors={errors.map((message) => ({ message }))} />}
    </Field>
  );
}