"use client";

import { motion } from "motion/react";
import { records, spring } from "./config";

export function NewRecordPicker({ onSelect }: { onSelect: (id: (typeof records)[number]["id"]) => void }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {records.map(({ id, label, description, Icon }, index) => (
        <motion.button
          key={id}
          type="button"
          layoutId={`card-${id}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...spring, delay: index * 0.04 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onSelect(id)}
          className="group flex min-h-28 flex-col items-start gap-1 rounded-[22px] bg-foreground/[0.035] p-4 text-left transition-colors hover:bg-primary/[0.08] focus-visible:bg-primary/[0.08]"
        >
          <Icon className="mb-1 size-6 text-primary transition-transform duration-200 group-hover:-translate-y-0.5 motion-reduce:transition-none" />
          <span className="text-base font-semibold">{label}</span>
          <span className="text-xs text-muted-foreground">{description}</span>
        </motion.button>
      ))}
    </div>
  );
}
