"use client";

import { useState } from "react";
import { IconScale } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SegmentedSwitch } from "@/components/ui/segmented-switch";
import { toast } from "@/components/ui/toast";
import { useUpdateDiscipline } from "@/hooks/use-disciplines";
import { describeRule, resolveRule, type RuleDefaults } from "@/lib/approval";
import type { Discipline, DisciplineRule } from "@/schemas/dashboard/discipline-schema";
import { ApiException } from "@/types/api";

type Form = DisciplineRule & { gradingSystem: "ARITHMETIC" | "WEIGHTED" };
type Preset = "inherit" | "media7" | "media6" | "media5" | "av" | "custom";

const EMPTY_RULE: DisciplineRule = {
  passingScore: null,
  maxAbsencePct: null,
  hasFinalExam: null,
  finalMinAverage: null,
  finalPassingScore: null,
  finalExamWeight: null,
};

// Presets só preenchem os campos; a API guarda os valores, não o nome do preset.
const PRESETS: Record<Exclude<Preset, "custom">, Form> = {
  inherit: { ...EMPTY_RULE, gradingSystem: "ARITHMETIC" },
  media7: { passingScore: 7, maxAbsencePct: 25, hasFinalExam: true, finalMinAverage: 4, finalPassingScore: 5, finalExamWeight: 0.5, gradingSystem: "ARITHMETIC" },
  media6: { ...EMPTY_RULE, passingScore: 6, maxAbsencePct: 25, hasFinalExam: false, gradingSystem: "ARITHMETIC" },
  media5: { ...EMPTY_RULE, passingScore: 5, maxAbsencePct: 25, hasFinalExam: false, gradingSystem: "ARITHMETIC" },
  av: { ...EMPTY_RULE, passingScore: 6, maxAbsencePct: 25, hasFinalExam: false, gradingSystem: "WEIGHTED" },
};

const PRESET_OPTIONS: { value: Preset; label: string }[] = [
  { value: "inherit", label: "Meu padrão" },
  { value: "media7", label: "Média 7 e final" },
  { value: "media6", label: "Média 6" },
  { value: "media5", label: "Média 5" },
  { value: "av", label: "AV1 a AV3" },
  { value: "custom", label: "Personalizada" },
];

const FINAL_WEIGHTS = [
  { value: "0.5", label: "(média + final) / 2" },
  { value: "0.6", label: "Final vale 60%" },
  { value: "1", label: "Final substitui a média" },
];

function formFrom(discipline: Discipline): Form {
  return {
    passingScore: discipline.passingScore ?? null,
    maxAbsencePct: discipline.maxAbsencePct ?? null,
    hasFinalExam: discipline.hasFinalExam ?? null,
    finalMinAverage: discipline.finalMinAverage ?? null,
    finalPassingScore: discipline.finalPassingScore ?? null,
    finalExamWeight: discipline.finalExamWeight ?? null,
    gradingSystem: discipline.gradingSystem === "WEIGHTED" ? "WEIGHTED" : "ARITHMETIC",
  };
}

function presetOf(form: Form): Preset {
  const match = (Object.keys(PRESETS) as Exclude<Preset, "custom">[]).find((key) =>
    (Object.keys(PRESETS[key]) as (keyof Form)[]).every((field) => (PRESETS[key][field] ?? null) === (form[field] ?? null)),
  );
  return match ?? "custom";
}

const toNumber = (raw: string): number | null => {
  const value = Number(raw.replace(",", "."));
  return raw.trim() === "" || !Number.isFinite(value) ? null : value;
};

function NumberField({ id, label, value, placeholder, suffix, onChange, min = 0, max = 10 }: { id: string; label: string; value: number | null | undefined; placeholder?: string; suffix?: string; onChange: (value: number | null) => void; min?: number; max?: number }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex items-center gap-2">
        <Input id={id} inputMode="decimal" type="number" step="0.5" min={min} max={max} value={value ?? ""} placeholder={placeholder} onChange={(event) => onChange(toNumber(event.target.value))} />
        {suffix && <span className="shrink-0 text-sm text-muted-foreground">{suffix}</span>}
      </div>
    </div>
  );
}

export function RuleDialog({ discipline, defaults, open, onOpenChange, onSaved }: { discipline: Discipline; defaults: RuleDefaults; open: boolean; onOpenChange: (open: boolean) => void; onSaved: () => void }) {
  const [form, setForm] = useState<Form>(() => formFrom(discipline));
  const [preset, setPreset] = useState<Preset>(() => presetOf(formFrom(discipline)));
  const { updateDiscipline, isUpdating } = useUpdateDiscipline(discipline.id);
  const rule = resolveRule(form, defaults);
  const invalid = form.finalMinAverage != null && form.finalMinAverage >= rule.passingScore;
  const set = (patch: Partial<Form>) => {
    setForm((current) => ({ ...current, ...patch }));
    setPreset("custom");
  };

  function choose(next: Preset) {
    setPreset(next);
    if (next !== "custom") setForm(PRESETS[next]);
  }

  async function save() {
    try {
      await updateDiscipline(form);
      toast.add({ type: "success", title: "Regra salva", description: "A situação da disciplina já usa a regra nova." });
      onSaved();
      onOpenChange(false);
    } catch (error) {
      toast.add({ type: "error", title: "Não foi possível salvar", description: error instanceof ApiException ? error.message : "A regra não mudou." });
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => { if (next) { setForm(formFrom(discipline)); setPreset(presetOf(formFrom(discipline))); } onOpenChange(next); }}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><IconScale aria-hidden className="size-5 text-primary" stroke={1.8} /> Regra de aprovação</DialogTitle>
          <DialogDescription>Confira com o plano de ensino. É com ela que calculamos quanto você precisa e quantas faltas ainda pode ter.</DialogDescription>
        </DialogHeader>

        <SegmentedSwitch aria-label="Modelo de regra" value={preset} onValueChange={choose} options={PRESET_OPTIONS} className="w-full justify-start" />

        {/* A regra em uma frase: é o que o aluno compara com o plano de ensino. */}
        <p aria-live="polite" className="rounded-[22px] bg-foreground/[0.035] p-4 text-[15px] font-medium leading-6 text-foreground">
          {describeRule(rule, discipline.workloadHours)}
        </p>

        {preset === "custom" && (
          <fieldset className="flex flex-col gap-4">
            <legend className="sr-only">Campos da regra</legend>
            <SegmentedSwitch
              aria-label="Tipo de média"
              value={form.gradingSystem}
              onValueChange={(value) => set({ gradingSystem: value })}
              options={[{ value: "ARITHMETIC", label: "Média simples" }, { value: "WEIGHTED", label: "Média ponderada" }]}
            />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <NumberField id="rule-passing" label="Média para aprovar" value={form.passingScore} placeholder={`${defaults.passingScore} (seu padrão)`} onChange={(value) => set({ passingScore: value })} />
              <NumberField id="rule-absence" label="Faltas permitidas" suffix="%" max={100} value={form.maxAbsencePct} placeholder={`${defaults.maxAbsencePct} (seu padrão)`} onChange={(value) => set({ maxAbsencePct: value })} />
            </div>
            <label className="flex min-h-11 items-center gap-3 text-sm font-medium">
              <Checkbox checked={rule.hasFinalExam} onCheckedChange={(checked) => set({ hasFinalExam: checked === true })} />
              Tem prova final ou recuperação
            </label>
            {rule.hasFinalExam && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <NumberField id="rule-final-min" label="Média mínima para fazer a final" value={form.finalMinAverage} placeholder="Sem mínimo" onChange={(value) => set({ finalMinAverage: value })} />
                <NumberField id="rule-final-pass" label="Média para passar na final" value={form.finalPassingScore} placeholder={`${rule.passingScore} (igual à aprovação)`} onChange={(value) => set({ finalPassingScore: value })} />
                <div className="flex min-w-0 flex-col gap-1.5 sm:col-span-2">
                  <Label htmlFor="rule-final-weight">Como a final entra na média</Label>
                  <select
                    id="rule-final-weight"
                    className="h-12 rounded-full bg-[rgb(255_255_255/0.92)] px-4 text-sm ring-1 ring-foreground/[0.07] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                    value={String(form.finalExamWeight ?? 0.5)}
                    onChange={(event) => set({ finalExamWeight: Number(event.target.value) })}
                  >
                    {FINAL_WEIGHTS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                  </select>
                </div>
              </div>
            )}
            {invalid && <p role="alert" className="text-sm text-[#C62F35]">A média mínima para a final precisa ser menor que a média de aprovação.</p>}
          </fieldset>
        )}

        <DialogFooter>
          <Button variant="outline" size="lg" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button size="lg" onClick={save} disabled={isUpdating || invalid}>{isUpdating ? "Salvando…" : "Salvar regra"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
