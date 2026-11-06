"use client"

import * as React from "react"
import { motion } from "motion/react"
import { cn } from "@/lib/utils"

interface SegmentedSwitchOption<Value extends string> {
  value: Value
  label: React.ReactNode
  disabled?: boolean
}

interface SegmentedSwitchProps<Value extends string>
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  value: Value
  onValueChange: (value: Value) => void
  options: SegmentedSwitchOption<Value>[]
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
export function SegmentedSwitch<Value extends string>({
  value,
  onValueChange,
  options,
  className,
  ...props
}: SegmentedSwitchProps<Value>) {
  const layoutId = React.useId()
  const groupRef = React.useRef<HTMLDivElement>(null)
  const enabledOptions = options.filter((option) => !option.disabled)
  const tabStop = enabledOptions.find((option) => option.value === value) ?? enabledOptions[0]

  return (
    <div
      ref={groupRef}
      role="radiogroup"
      className={cn(
        "inline-flex min-h-12 max-w-full flex-wrap items-center rounded-full bg-foreground/[0.06] p-1",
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
            tabIndex={tabStop?.value === option.value ? 0 : -1}
            onClick={() => onValueChange(option.value)}
            onKeyDown={(event) => {
              const index = enabledOptions.findIndex((item) => item.value === option.value)
              let nextIndex: number

              switch (event.key) {
                case "ArrowRight":
                case "ArrowDown":
                  nextIndex = (index + 1) % enabledOptions.length
                  break
                case "ArrowLeft":
                case "ArrowUp":
                  nextIndex = (index - 1 + enabledOptions.length) % enabledOptions.length
                  break
                case "Home":
                  nextIndex = 0
                  break
                case "End":
                  nextIndex = enabledOptions.length - 1
                  break
                default:
                  return
              }

              event.preventDefault()
              onValueChange(enabledOptions[nextIndex].value)
              groupRef.current?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)")[nextIndex]?.focus()
            }}
            className={cn(
              "relative min-h-10 min-w-0 flex-auto rounded-full px-3 py-1 text-sm font-medium",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
              "disabled:pointer-events-none disabled:opacity-50",
              isActive ? "text-foreground font-semibold" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {isActive && (
              <motion.span
                layoutId={`${layoutId}-bg`}
                className="absolute inset-0 rounded-full bg-white shadow-[0_1px_2px_rgb(20_40_100/0.1),0_4px_10px_-4px_rgb(20_40_100/0.18)]"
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
