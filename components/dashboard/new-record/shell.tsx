"use client";

import { Button } from "@/components/ui/button";
import { IconArrowLeft, IconLoader2 } from "@tabler/icons-react";
import { motion } from "motion/react";
import type { ComponentType, ReactNode } from "react";
import { sectionReveal, singleRecordDetails, spring, type SingleRecordType } from "./config";
import { useRecordIntegration } from "./integration";

export function NewRecordShell({
  id,
  children,
  onBack,
  isSubmitting = false,
  title,
  submitLabel,
  submitIcon: SubmitIcon,
  secondaryAction,
}: {
  id: SingleRecordType;
  children: ReactNode;
  onBack?: () => void;
  isSubmitting?: boolean;
  title?: string;
  submitLabel?: string;
  submitIcon?: ComponentType<{ className?: string }>;
  secondaryAction?: ReactNode;
}) {
  const record = singleRecordDetails[id];
  const Icon = SubmitIcon ?? record.Icon;
  const integration = useRecordIntegration();
  const saving = isSubmitting || Boolean(integration?.isSaving);

  return (
    <>
      <motion.div
        layoutId={`card-${id}`}
        transition={spring}
        initial="hidden"
        animate="show"
        variants={{ show: { transition: { staggerChildren: 0.06, delayChildren: 0.08 } } }}
        className="flex flex-col gap-4"
      >
        {(onBack || title) && (
          <motion.div variants={sectionReveal} className="flex items-center gap-2">
            {onBack && (
              <Button type="button" variant="ghost" size="sm" onClick={onBack} className="-ms-2 text-muted-foreground">
                <IconArrowLeft /> Voltar
              </Button>
            )}
            {title && <p className="text-sm font-semibold">{title}</p>}
          </motion.div>
        )}
        {children}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.22, duration: 0.25 }}
        className="mt-3 flex flex-col gap-2"
      >
        <Button type="submit" size="lg" disabled={saving} aria-busy={saving} className="h-12 w-full">
          {saving ? <IconLoader2 className="size-5 animate-spin motion-reduce:animate-none" /> : <Icon className="size-5" />}
          {saving ? "Salvando…" : (submitLabel ?? record.submitLabel)}
        </Button>
        {secondaryAction}
      </motion.div>
    </>
  );
}
