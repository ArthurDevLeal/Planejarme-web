"use client";

import { useMemo } from "react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useArquivosContext } from "./visao-geral/context";
import { cn } from "@/lib/utils";

export interface DisciplineSelectProps {
  className?: string;
  triggerClassName?: string;
  allowGeneral?: boolean;
  generalLabel?: string;
}

export function DisciplineSelect({
  className,
  triggerClassName,
  allowGeneral = false,
  generalLabel = "Geral (sem matéria)",
}: DisciplineSelectProps = {}) {
  const { disciplines, selectedDiscipline, setSelectedDiscipline } =
    useArquivosContext();

  const disciplineItems = useMemo(() => {
    const items = [
      { value: "all", label: "Todas as matérias" },
      ...disciplines.map((d) => ({ value: d.id, label: d.name })),
    ];
    if (allowGeneral) {
      items.push({ value: "general", label: generalLabel });
    }
    return items;
  }, [disciplines, allowGeneral, generalLabel]);

  const resolvedValue = useMemo(() => {
    if (
      !selectedDiscipline ||
      selectedDiscipline === "all" ||
      selectedDiscipline.toLowerCase() === "todas as matérias" ||
      selectedDiscipline.toLowerCase() === "todas as materias" ||
      selectedDiscipline.toLowerCase() === "todas"
    ) {
      return "all";
    }
    if (
      selectedDiscipline === "general" ||
      selectedDiscipline.toLowerCase() === "geral" ||
      selectedDiscipline.toLowerCase() === "sem matéria" ||
      selectedDiscipline.toLowerCase() === "sem materia"
    ) {
      return "general";
    }
    const match = disciplines.find(
      (d) =>
        d.id.toLowerCase() === selectedDiscipline.toLowerCase() ||
        d.name.toLowerCase() === selectedDiscipline.toLowerCase(),
    );
    return match ? match.id : selectedDiscipline;
  }, [selectedDiscipline, disciplines]);

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Select
        value={resolvedValue}
        onValueChange={(val) => {
          if (typeof val === "string") {
            setSelectedDiscipline(val);
          }
        }}
        items={disciplineItems}
      >
        <SelectTrigger
          className={cn(
            "w-full sm:w-56 data-[size=default]:h-10 text-xs",
            triggerClassName,
          )}
          aria-label="Filtrar por matéria"
        >
          <SelectValue placeholder="Todas as matérias" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectItem value="all">Todas as matérias</SelectItem>
            {allowGeneral && (
              <SelectItem value="general">{generalLabel}</SelectItem>
            )}
            {disciplines.map((d) => (
              <SelectItem key={d.id} value={d.id}>
                {d.name}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}
