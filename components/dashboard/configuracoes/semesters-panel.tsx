"use client";

import { useState } from "react";
import { Card } from "@/components/dashboard/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { IconAlertTriangle, IconCalendarPlus, IconCircleCheck } from "@tabler/icons-react";
import { useSettings } from "./context";
import { SwitchSemesterDialog } from "./switch-semester-dialog";
import { CreateSemesterDialog, type NewSemesterInput } from "./create-semester-dialog";
import type { SemesterItem } from "@/schemas/dashboard/semester-schema";

export function SemestersPanel() {
  const {
    semesters,
    currentSemester,
    activeSemesterId,
    disciplines,
    switchSemester,
    isSwitchingSemester,
    addSemester,
    isCreatingSemester,
    formatRange,
    suggestDates,
  } = useSettings();

  const [toSwitch, setToSwitch] = useState<SemesterItem | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  async function handleSwitch(id: string) {
    return switchSemester(id);
  }

  async function handleCreate(input: NewSemesterInput) {
    return addSemester(input);
  }

  const missingDates = !currentSemester?.startDate || !currentSemester?.endDate;

  return (
    <>
      <Card aria-label="Semestres">
        <Card.Header className="flex-row flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-2">
            <Card.Title>Semestres</Card.Title>
            <Card.Description>
              Cada semestre guarda as próprias disciplinas, notas e faltas. Trocar de semestre
              não apaga nada — você pode alternar quando quiser.
            </Card.Description>
          </div>
          <Button type="button" size="lg" onClick={() => setCreateOpen(true)}>
            <IconCalendarPlus className="size-5" />
            Novo semestre
          </Button>
        </Card.Header>

        <Card.Content className="flex flex-col gap-4">
          {missingDates && (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-2xl bg-destructive/10 px-4 py-3 text-sm text-destructive"
            >
              <IconAlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              O semestre em exibição está sem data de início ou término. Enquanto isso, a contagem
              de aulas fica sem período definido.
            </p>
          )}

          <ul className="flex min-w-0 flex-col gap-3">
            {semesters.map((semester) => {
              const isActive = semester.id === activeSemesterId;
              // A contagem de disciplinas vem do `_count` do backend e não faz
              // parte do schema validado da lista.
              const counts = (semester as { _count?: { disciplines?: number } })._count;
              const disciplineCount =
                counts?.disciplines ?? (isActive ? disciplines.length : 0);
              return (
                <li
                  key={semester.id}
                  className="flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-2xl bg-muted/40 px-4 py-3"
                >
                  <div className="flex min-w-0 flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold">{semester.name}</span>
                      {isActive && (
                        <Badge variant="secondary" className="gap-1">
                          <IconCircleCheck className="size-3.5" aria-hidden="true" />
                          Em exibição
                        </Badge>
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {formatRange(semester)} ·{" "}
                      {disciplineCount === 1
                        ? "1 disciplina"
                        : `${disciplineCount} disciplinas`}
                    </span>
                  </div>

                  {!isActive && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setToSwitch(semester)}
                    >
                      Usar este semestre
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        </Card.Content>
      </Card>

      <SwitchSemesterDialog
        semester={toSwitch}
        rangeLabel={toSwitch ? formatRange(toSwitch) : ""}
        open={Boolean(toSwitch)}
        onOpenChange={(open) => {
          if (!open) setToSwitch(null);
        }}
        onConfirm={handleSwitch}
        isSwitching={isSwitchingSemester}
      />

      <CreateSemesterDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreate={handleCreate}
        isCreating={isCreatingSemester}
        disciplines={disciplines}
        currentSemesterName={currentSemester?.name}
        suggestDates={suggestDates}
      />
    </>
  );
}
