"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

interface SegmentedSwitchOption {
  value: string
  label: string
  disabled?: boolean
}

interface SegmentedSwitchProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  value: string
  onValueChange: (value: string) => void
  options: SegmentedSwitchOption[]
}

/**
 * SegmentedSwitch
 *
 * Toggle de duas (ou mais) opções em formato "pill", no padrão visual do
 * shadcn/ui (bg-muted, bg-background, text-muted-foreground, ring, shadow-sm).
 * Substitui um <Switch> booleano quando você tem opções nomeadas em vez de
 * on/off.
 *
 * Uso:
 * const [tipo, setTipo] = React.useState("simples")
 * <SegmentedSwitch
 *   value={tipo}
 *   onValueChange={setTipo}
 *   options={[
 *     { value: "simples", label: "Simples" },
 *     { value: "ponderado", label: "Ponderado" },
 *   ]}
 * />
 */
export function SegmentedSwitch({
  value,
  onValueChange,
  options,
  className,
  ...props
}: SegmentedSwitchProps) {
  const layoutId = React.useId()

  return (
    <div
      role="radiogroup"
      className={cn(
        "inline-flex h-12 items-center rounded-full bg-muted p-1",
        className
      )}
      {...props}
    >
      {options.map((option) => {
        const isActive = option.value === value

        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={isActive}
            disabled={option.disabled}
            onClick={() => onValueChange(option.value)}
            className={cn(
              "relative rounded-full px-4 h-9 text-sm font-medium",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
              "disabled:pointer-events-none disabled:opacity-50",
              isActive ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {isActive && (
              <motion.span
                layoutId={`${layoutId}-bg`}
                className="absolute inset-0 rounded-full bg-primary shadow-sm"
                transition={{ type: "spring", stiffness: 500, damping: 35 }}
              />
            )}
            <span className="relative z-10">{option.label}</span>
          </button>
        )
      })}
    </div>
  )
}