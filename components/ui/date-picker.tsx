"use client"

import * as React from "react"
import { format, isValid, parse } from "date-fns"
import { ptBR } from "date-fns/locale"
import { IconCalendarClock } from "@tabler/icons-react"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

const ISO_DATE = "yyyy-MM-dd"

interface DatePickerProps {
  id?: string
  /** Data no formato yyyy-MM-dd, ou string vazia quando não há data. */
  value: string
  onValueChange: (value: string) => void
  onBlur?: () => void
  placeholder?: string
  className?: string
  "aria-invalid"?: boolean
}

function DatePicker({
  id,
  value,
  onValueChange,
  onBlur,
  placeholder = "Selecione a data",
  className,
  "aria-invalid": ariaInvalid,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false)
  const parsed = value ? parse(value, ISO_DATE, new Date()) : undefined
  const selected = parsed && isValid(parsed) ? parsed : undefined

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            id={id}
            variant="outline"
            aria-invalid={ariaInvalid}
            onBlur={onBlur}
            className={cn("h-12 justify-between px-5 font-normal", className)}
          />
        }
      >
        <span className={cn("truncate", !selected && "text-muted-foreground")}>
          {selected ? format(selected, "PPP", { locale: ptBR }) : placeholder}
        </span>
        <IconCalendarClock className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-3">
        <Calendar
          mode="single"
          locale={ptBR}
          selected={selected}
          defaultMonth={selected}
          onSelect={(date) => {
            if (!date) return
            onValueChange(format(date, ISO_DATE))
            setOpen(false)
          }}
        />
      </PopoverContent>
    </Popover>
  )
}

export { DatePicker }
