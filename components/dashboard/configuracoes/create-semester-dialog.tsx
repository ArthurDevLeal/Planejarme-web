"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Field, FieldLabel } from "@/components/ui/field";
import { IconCalendarPlus } from "@tabler/icons-react";
import { SettingsField } from "./field";
import { settingsPillClass } from "./config";
import type { Discipline } from "@/schemas/dashboard/discipline-schema";

export interface NewSemesterInput {
  name: string;
  startDate: string;
  endDate: string;
  makeCurrent: boolean;
  copyDisciplineIds?: string[];
  copySchedules?: boolean;
}

interface CreateSemesterDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (input: NewSemesterInput) => Promise<boolean>;
  isCreating?: boolean;
  /** Disciplinas do semestre atual, oferecidas para cópia. */
  disciplines: Discipline[];
  currentSemesterName?: string;
  suggestDates: () => { startDate: string; endDate: string };
}

export function CreateSemesterDialog({  open,
  onOpenChange,
  disciplines,
  ...props
}: CreateSemesterDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        {open && (
          // A chave remonta o formulário a cada abertura, limpando os campos.
          <CreateSemesterForm
            key="new-semester"
            disciplines={disciplines}
            onOpenChange={onOpenChange}
            {...props}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function CreateSemesterForm({
  onOpenChange,
  onCreate,
  isCreating = false,
  disciplines,
  currentSemesterName,
  suggestDates,
}: Omit<CreateSemesterDialogProps, "open">) {
  const [initialDates] = useState(suggestDates);
  const [name, setName] = useState("");
  const [startDate, setStartDate] = useState(initialDates.startDate);
  const [endDate, setEndDate] = useState(initialDates.endDate);
  const [makeCurrent, setMakeCurrent] = useState(true);
  const [selected, setSelected] = useState<string[]>([]);
  const [copySchedules, setCopySchedules] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  function toggleDiscipline(id: string, checked: boolean) {
    setSelected((current) =>
      checked ? [...current, id] : current.filter((item) => item !== id),
    );
  }

  async function handleSubmit() {
    setLocalError(null);
    if (!name.trim()) {
      setLocalError("Informe o nome do semestre, por exemplo 2026.2.");
      return;
    }
    if (!startDate || !endDate) {
      setLocalError("Informe a data de início e a data de término.");
      return;
    }
    if (endDate < startDate) {
      setLocalError("A data de término não pode ser anterior à data de início.");
      return;
    }
    const created = await onCreate({
      name: name.trim(),
      startDate,
      endDate,
      makeCurrent,
      copyDisciplineIds: selected.length > 0 ? selected : undefined,
      copySchedules: selected.length > 0 ? copySchedules : undefined,
    });
    if (created) onOpenChange(false);
  }

  return (
    <>
      <DialogHeader className="gap-2">
        <div className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
          <IconCalendarPlus className="size-5" />
        </div>
        <DialogTitle className="text-lg font-semibold">Novo semestre</DialogTitle>
        <DialogDescription className="text-sm text-muted-foreground">
          O período letivo define desde quando as aulas contam faltas. O semestre atual não é
          apagado.
        </DialogDescription>
      </DialogHeader>

      <div className="flex min-w-0 flex-col gap-5">
        <SettingsField
          label="Nome do semestre"
          htmlFor="new-semester-name"
          error={localError}
          hint="Use o padrão da sua instituição, por exemplo 2026.2."
        >
          <Input
            id="new-semester-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="2026.2"
            aria-invalid={Boolean(localError)}
            className={settingsPillClass}
          />
        </SettingsField>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <SettingsField label="Início das aulas" htmlFor="new-semester-start">
            <Input
              id="new-semester-start"
              type="date"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
              className={settingsPillClass}
            />
          </SettingsField>

          <SettingsField label="Término das aulas" htmlFor="new-semester-end">
            <Input
              id="new-semester-end"
              type="date"
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
              className={settingsPillClass}
            />
          </SettingsField>
        </div>

        <Field orientation="horizontal" className="items-center">
          <Checkbox
            id="new-semester-current"
            checked={makeCurrent}
            onCheckedChange={(value) => setMakeCurrent(value)}
          />
          <FieldLabel htmlFor="new-semester-current" className="text-sm font-medium">
            Usar este semestre como o atual
          </FieldLabel>
        </Field>

        {disciplines.length > 0 && (
          <fieldset className="flex min-w-0 flex-col gap-3 rounded-2xl bg-muted/40 p-4">
            <legend className="px-1 text-sm font-medium">
              Copiar disciplinas{currentSemesterName ? ` de ${currentSemesterName}` : ""} (opcional)
            </legend>
            <p className="text-xs text-muted-foreground">
              Nome, professor, sala, carga horária e sistema de notas. Notas, faltas, tarefas e
              materiais não são copiados.
            </p>

            <ul className="flex min-w-0 flex-col gap-1">
              {disciplines.map((discipline) => (
                <li key={discipline.id} className="min-w-0">
                  <Field orientation="horizontal" className="items-center gap-2">
                    <Checkbox
                      id={`copy-${discipline.id}`}
                      checked={selected.includes(discipline.id)}
                      onCheckedChange={(value) => toggleDiscipline(discipline.id, value)}
                    />
                    <FieldLabel
                      htmlFor={`copy-${discipline.id}`}
                      className="min-w-0 flex-1 truncate text-sm font-normal"
                    >
                      {discipline.name}
                    </FieldLabel>
                  </Field>
                </li>
              ))}
            </ul>

            {selected.length > 0 && (
              <Field orientation="horizontal" className="items-center gap-2">
                <Checkbox
                  id="copy-schedules"
                  checked={copySchedules}
                  onCheckedChange={(value) => setCopySchedules(value)}
                />
                <FieldLabel htmlFor="copy-schedules" className="text-sm font-normal">
                  Copiar também os horários das aulas
                </FieldLabel>
              </Field>
            )}
          </fieldset>
        )}
      </div>

      <DialogFooter className="mt-4 flex gap-2 sm:justify-end">
        <Button
          type="button"
          variant="outline"
          disabled={isCreating}
          onClick={() => onOpenChange(false)}
        >
          Cancelar
        </Button>
        <Button type="button" disabled={isCreating} onClick={() => void handleSubmit()}>
          {isCreating ? "Criando..." : "Criar semestre"}
        </Button>
      </DialogFooter>
    </>
  );
}
