"use client";

import React from "react";
import { Label } from "@/components/ui/label";
import { SegmentedSwitch } from "@/components/ui/segmented-switch";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCalculadoraMedia } from "./context";

export function CalculadoraMediaSearch() {
  const calc = useCalculadoraMedia();

  const tipo = calc?.tipo ?? "simples";
  const disciplines = calc?.disciplines ?? [];
  const selectedDisciplineId = calc?.selectedDisciplineId ?? "";

  return (
    <div className="flex flex-col gap-1">
      <Label htmlFor="discipline-search">Selecione aqui sua matéria</Label>
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <Select
          value={selectedDisciplineId}
          onValueChange={(value) => {
            if (calc && typeof value === "string") {
              calc.setSelectedDisciplineId(value);
            }
          }}
          items={
            disciplines.length > 0
              ? disciplines.map((d) => ({
                  value: d.id,
                  label: d.name,
                }))
              : []
          }
        >
          <SelectTrigger id="discipline-search" className="w-full sm:w-80 h-12">
            <SelectValue placeholder="Selecione sua matéria aqui" />
          </SelectTrigger>

          <SelectContent>
            <SelectGroup>
              {disciplines.length > 0 ? (
                disciplines.map((d) => (
                  <SelectItem key={d.id} value={d.id}>
                    {d.name}
                  </SelectItem>
                ))
              ) : (
                <SelectItem value="_empty" disabled>
                  Nenhuma disciplina cadastrada
                </SelectItem>
              )}
            </SelectGroup>
          </SelectContent>
        </Select>

        <SegmentedSwitch
          value={tipo}
          onValueChange={(value) => {
            if (calc) {
              calc.handleTipoChange(value);
            }
          }}
          options={[
            { value: "simples", label: "Simples" },
            { value: "ponderado", label: "Ponderado" },
          ]}
        />
      </div>
    </div>
  );
}
