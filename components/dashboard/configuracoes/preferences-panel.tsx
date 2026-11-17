"use client";

import { Card } from "@/components/dashboard/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { SegmentedSwitch } from "@/components/ui/segmented-switch";
import { useSettings } from "./context";
import { SettingsField } from "./field";
import { settingsPillClass } from "./config";

export function PreferencesPanel() {
  const {
    preferences,
    updatePreferencesField,
    savePreferences,
    isSavingPreferences,
    preferencesDirty,
  } = useSettings();

  return (
    <Card aria-label="Preferências acadêmicas">
      <Card.Header>
        <Card.Title>Preferências acadêmicas</Card.Title>
        <Card.Description>
          Estes valores são o padrão da sua conta. A disciplina pode ter um sistema de
          notas próprio.
        </Card.Description>
      </Card.Header>

      <Card.Content className="flex flex-col gap-5">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <SettingsField
            label="Média para aprovação"
            htmlFor="settings-passing-score"
            hint="Nota mínima para ser aprovado, de 0 a 10."
          >
            <Input
              id="settings-passing-score"
              inputMode="decimal"
              value={preferences.passingScore}
              onChange={(event) =>
                updatePreferencesField("passingScore", event.target.value)
              }
              className={settingsPillClass}
            />
          </SettingsField>

          <SettingsField
            label="Limite de faltas (%)"
            htmlFor="settings-max-absence"
            hint="Percentual máximo de faltas sobre a carga horária."
          >
            <Input
              id="settings-max-absence"
              inputMode="decimal"
              value={preferences.maxAbsencePct}
              onChange={(event) =>
                updatePreferencesField("maxAbsencePct", event.target.value)
              }
              className={settingsPillClass}
            />
          </SettingsField>
        </div>

        <SettingsField label="Sistema de notas padrão">
          <SegmentedSwitch
            value={preferences.defaultGradingSystem}
            onValueChange={(value) =>
              updatePreferencesField("defaultGradingSystem", value)
            }
            options={[
              { value: "ARITHMETIC", label: "Média aritmética" },
              { value: "WEIGHTED", label: "Média ponderada" },
            ]}
            aria-label="Sistema de notas padrão"
          />
        </SettingsField>

        <SettingsField
          label="Arredondamento das notas"
          hint="Médias e notas necessárias aparecem com duas casas decimais."
        >
          <SegmentedSwitch
            value={preferences.roundingMode}
            onValueChange={(value) => updatePreferencesField("roundingMode", value)}
            options={[
              { value: "NEAREST", label: "Mais próximo" },
              { value: "UP", label: "Para cima" },
              { value: "DOWN", label: "Para baixo" },
            ]}
            aria-label="Arredondamento das notas"
          />
        </SettingsField>
        <label className="flex min-h-11 items-start gap-3 text-sm">
          <Checkbox
            className="mt-0.5"
            checked={preferences.riskEmails === "true"}
            onCheckedChange={(checked) => updatePreferencesField("riskEmails", String(checked === true))}
          />
          <span className="flex flex-col gap-0.5">
            <span className="font-medium text-foreground">Avisos de risco por e-mail</span>
            <span className="text-muted-foreground">No máximo um e-mail por dia, só quando uma disciplina corre risco de reprovar por nota ou falta.</span>
          </span>
        </label>
        <label className="flex min-h-11 items-start gap-3 text-sm">
          <Checkbox
            className="mt-0.5"
            checked={preferences.weeklyEmails === "true"}
            onCheckedChange={(checked) => updatePreferencesField("weeklyEmails", String(checked === true))}
          />
          <span className="flex flex-col gap-0.5">
            <span className="font-medium text-foreground">Resumo semanal por e-mail</span>
            <span className="text-muted-foreground">Toda segunda, as tarefas e provas dos próximos 7 dias.</span>
          </span>
        </label>
      </Card.Content>

      <div className="flex flex-wrap items-center justify-end gap-3">
        <Button
          type="button"
          onClick={() => void savePreferences()}
          disabled={isSavingPreferences || !preferencesDirty}
        >
          {isSavingPreferences ? "Salvando..." : "Salvar preferências"}
        </Button>
      </div>
    </Card>
  );
}
