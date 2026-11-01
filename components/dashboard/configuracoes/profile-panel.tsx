"use client";

import { Card } from "@/components/dashboard/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSettings } from "./context";
import { SettingsField } from "./field";
import { settingsPillClass } from "./config";

export function ProfilePanel() {
  const { profile, updateProfileField, saveProfile, isSavingProfile, profileDirty } =
    useSettings();

  return (
    <Card aria-label="Meu perfil">
      <Card.Header>
        <Card.Title>Meu perfil</Card.Title>
        <Card.Description>
          Seus dados de identificação acadêmica. O e-mail é usado para entrar na conta.
        </Card.Description>
      </Card.Header>

      <Card.Content className="flex flex-col gap-5">
        <SettingsField label="Nome" htmlFor="settings-name">
          <Input
            id="settings-name"
            value={profile.name}
            onChange={(event) => updateProfileField("name", event.target.value)}
            autoComplete="name"
            className={settingsPillClass}
          />
        </SettingsField>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <SettingsField label="E-mail" htmlFor="settings-email">
            <Input
              id="settings-email"
              type="email"
              value={profile.email}
              onChange={(event) => updateProfileField("email", event.target.value)}
              autoComplete="email"
              className={settingsPillClass}
            />
          </SettingsField>

          <SettingsField label="Telefone" htmlFor="settings-phone">
            <Input
              id="settings-phone"
              value={profile.phone}
              onChange={(event) => updateProfileField("phone", event.target.value)}
              autoComplete="tel"
              placeholder="(00) 00000-0000"
              className={settingsPillClass}
            />
          </SettingsField>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <SettingsField label="Curso" htmlFor="settings-course">
            <Input
              id="settings-course"
              value={profile.course}
              onChange={(event) => updateProfileField("course", event.target.value)}
              placeholder="Ex: Ciência da Computação"
              className={settingsPillClass}
            />
          </SettingsField>

          <SettingsField label="Instituição" htmlFor="settings-institution">
            <Input
              id="settings-institution"
              value={profile.institution}
              onChange={(event) => updateProfileField("institution", event.target.value)}
              placeholder="Ex: UESB"
              className={settingsPillClass}
            />
          </SettingsField>
        </div>
      </Card.Content>

      <div className="flex flex-wrap items-center justify-end gap-3">
        <Button
          type="button"
          onClick={() => void saveProfile()}
          disabled={isSavingProfile || !profileDirty}
        >
          {isSavingProfile ? "Salvando..." : "Salvar alterações"}
        </Button>
      </div>
    </Card>
  );
}
