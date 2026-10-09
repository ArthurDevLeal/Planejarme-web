"use client";

import { IconDownload } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { useStatistics } from "./root";

export function StatisticsActions() {
  const { periods, data, selectPeriod, exportReport } = useStatistics();
  return (
    <>
      <Select
        value={data?.id ?? ""}
        onValueChange={(value) => {
          if (value) selectPeriod(value);
        }}
        items={periods.map((period) => ({
          value: period.id,
          label: period.label,
        }))}
      >
        <SelectTrigger aria-label="Período da análise" className="max-w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {periods.map((period) => (
            <SelectItem key={period.id} value={period.id}>
              {period.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button size="lg" onClick={exportReport} disabled={!data}>
        <IconDownload aria-hidden /> Exportar Relatório
      </Button>
    </>
  );
}
