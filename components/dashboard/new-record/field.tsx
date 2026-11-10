"use client";

import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { IconAlertCircle } from "@tabler/icons-react";
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { labelClass, sectionReveal } from "./config";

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
      {errors && (
        <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.18 }} className="flex items-start gap-1.5 px-1 text-destructive">
          <IconAlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
          <FieldError errors={errors.map((message) => ({ message }))} />
        </motion.div>
      )}
    </Field>
  );
}

/** Grupo de campos do formulário: um poço com título curto. Entra em sequência com os vizinhos (ver NewRecordShell). */
export function NewRecordSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <motion.fieldset variants={sectionReveal} className="flex min-w-0 flex-col gap-3 rounded-[22px] bg-foreground/[0.035] p-4">
      <legend className="float-left w-full px-1 text-xs font-semibold text-muted-foreground">{title}</legend>
      {children}
    </motion.fieldset>
  );
}
