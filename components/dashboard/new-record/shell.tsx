"use client";

import { Button } from "@/components/ui/button";
import { IconArrowBackUp } from "@tabler/icons-react";
import { motion } from "motion/react";
import type { ComponentType, ReactNode } from "react";
import { singleRecordDetails, spring, type SingleRecordType } from "./config";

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

  return (
    <>
      <motion.div
        layoutId={`card-${id}`}
        transition={spring}
        style={{ borderRadius: 24 }}
        className="flex flex-col gap-4 bg-primary p-6 text-primary-foreground"
      >
        <div className="flex items-center justify-between">
          <motion.p layoutId={`title-${id}`} layout="position" transition={spring} className="text-lg font-medium">
            {title ?? record.label}
          </motion.p>
          {onBack && (
            <button
              type="button"
              aria-label="Voltar"
              onClick={onBack}
              className="rounded-full p-1 opacity-80 transition-opacity hover:opacity-100"
            >
              <IconArrowBackUp className="size-6" />
            </button>
          )}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.25 }}
          className="flex flex-col gap-4"
        >
          {children}
        </motion.div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25, duration: 0.25 }}
        className="flex flex-col gap-2"
      >
        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting}
          className="h-14 w-full rounded-full text-base"
        >
          <Icon className="size-5" /> {isSubmitting ? "Salvando..." : (submitLabel ?? record.submitLabel)}
        </Button>
        {secondaryAction}
      </motion.div>
    </>
  );
}
