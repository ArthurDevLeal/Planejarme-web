"use client";

import { useState } from "react";
import { Card } from "@/components/dashboard/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSettings } from "./context";
import { SettingsField } from "./field";
import { settingsPillClass } from "./config";

const emptyForm = { current: "", next: "", confirm: "" };

export function SecurityPanel() {
  const { submitPassword, isChangingPassword } = useSettings();
  const [form, setForm] = useState(emptyForm);
  const [localError, setLocalError] = useState<string | null>(null);

  function update(field: keyof typeof emptyForm, value: string) {
    setLocalError(null);
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit() {
    setLocalError(null);
    if (form.current.length < 6 || form.next.length < 6) {
      setLocalError("A senha precisa ter ao menos 6 caracteres.");
      return;
    }
    if (form.next !== form.confirm) {
      setLocalError("A confirmação precisa ser igual à nova senha.");
      return;
    }
    const saved = await submitPassword(form.current, form.next);
    if (saved) setForm(emptyForm);
  }

  const canSubmit =
    form.current.length > 0 &&
    form.next.length > 0 &&
    form.confirm.length > 0 &&
    !isChangingPassword;

  return (
    <Card aria-label="Segurança">
      <Card.Header>
        <Card.Title>Segurança</Card.Title>
        <Card.Description>
          Para trocar a senha, informe a senha atual. Sua sessão neste dispositivo continua ativa.
        </Card.Description>
      </Card.Header>

      <Card.Content className="flex flex-col gap-5">
        <SettingsField label="Senha atual" htmlFor="settings-current-password">
          <Input
            id="settings-current-password"
            type="password"
            value={form.current}
            onChange={(event) => update("current", event.target.value)}
            autoComplete="current-password"
            className={settingsPillClass}
          />
        </SettingsField>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <SettingsField label="Nova senha" htmlFor="settings-new-password">
            <Input
              id="settings-new-password"
              type="password"
              value={form.next}
              onChange={(event) => update("next", event.target.value)}
              autoComplete="new-password"
              className={settingsPillClass}
            />
          </SettingsField>

          <SettingsField
            label="Confirmar nova senha"
            htmlFor="settings-confirm-password"
            error={localError}
          >
            <Input
              id="settings-confirm-password"
              type="password"
              value={form.confirm}
              onChange={(event) => update("confirm", event.target.value)}
              autoComplete="new-password"
              aria-invalid={Boolean(localError)}
              className={settingsPillClass}
            />
          </SettingsField>
        </div>
      </Card.Content>

      <div className="flex flex-wrap items-center justify-end gap-3">
        <Button
          type="button"
          onClick={() => void handleSubmit()}
          disabled={!canSubmit}
        >
          {isChangingPassword ? "Alterando..." : "Alterar senha"}
        </Button>
      </div>
    </Card>
  );
}
