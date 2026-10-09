"use client";

import { motion } from "motion/react";
import { records, spring } from "./config";

export function NewRecordPicker({ onSelect }: { onSelect: (id: (typeof records)[number]["id"]) => void }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
      {records.map(({ id, label, Icon }) => (
        <motion.button
          key={id}
          type="button"
          layoutId={`card-${id}`}
          transition={spring}
          style={{ borderRadius: 24 }}
          onClick={() => onSelect(id)}
          className="flex min-h-36 flex-col items-center justify-center gap-2 bg-primary text-primary-foreground transition-[filter] hover:brightness-110"
        >
          <motion.span layoutId={`title-${id}`} layout="position" transition={spring} className="text-lg font-medium">
            {label}
          </motion.span>
          <Icon className="size-6" />
        </motion.button>
      ))}
    </div>
  );
}
