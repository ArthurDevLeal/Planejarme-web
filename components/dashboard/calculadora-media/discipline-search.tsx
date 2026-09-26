"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { IconSearch } from "@tabler/icons-react";
import React from "react";
const items = [
  { label: "Light", value: "light" },
  { label: "Dark", value: "dark" },
  { label: "System", value: "system" },
];
export function CalculadoraMediaSearch() {
  const [tipo, setTipo] = React.useState("simples");
  return (
    <div className="flex flex-col gap-1">
      <Label htmlFor="discipline-search">Selecione aqui sua matéria</Label>
      <div className="flex gap-2">
        <Input id="discipline-search" className="min-w-100" placeholder="Selecione sua matéria aqui" />

        <Select>
          <SelectTrigger className="min-w-60 h-12">
            <SelectValue placeholder="Selecione sua matéria aqui" />
          </SelectTrigger>

          <SelectContent>
            <SelectGroup>
              {items.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>

        <SegmentedSwitch
          value={tipo}
          onValueChange={setTipo}
          options={[
            { value: "simples", label: "Simples" },
            { value: "ponderado", label: "Ponderado" },
          ]}
        />
       
      </div>
    </div>
  );
}
