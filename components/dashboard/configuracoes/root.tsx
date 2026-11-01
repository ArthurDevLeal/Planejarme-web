"use client";

import { useState } from "react";
import { SettingsContext } from "./context";
import { SettingsNav } from "./nav";
import { ProfilePanel } from "./profile-panel";
import { SecurityPanel } from "./security-panel";
import { AccountDataCard } from "./account-data-card";
import { PreferencesPanel } from "./preferences-panel";
import { SemestersPanel } from "./semesters-panel";
import type { SettingsSection } from "./sections";
import { useSettingsPage, type SettingsPageInitialData } from "@/hooks/use-settings-page";

export function SettingsRoot(props: SettingsPageInitialData) {
  const screen = useSettingsPage(props);
  const [section, setSection] = useState<SettingsSection>("perfil");

  return (
    <SettingsContext.Provider value={screen}>
      <div className="flex h-full min-h-0 w-full flex-col gap-4">
        {screen.loadError && (
          <p role="alert" className="rounded-3xl bg-destructive/10 px-5 py-3 text-sm text-destructive">
            {screen.loadError}
          </p>
        )}
        <div className="grid min-w-0 grid-cols-1 gap-5 @4xl/dashboard:grid-cols-[15rem_minmax(0,1fr)]">
          <SettingsNav active={section} onSelect={setSection} />
          <div className="flex min-w-0 flex-col gap-5">
            {section === "perfil" && <ProfilePanel />}
            {section === "seguranca" && (
              <>
                <SecurityPanel />
                <AccountDataCard />
              </>
            )}
            {section === "preferencias" && <PreferencesPanel />}
            {section === "semestres" && <SemestersPanel />}
          </div>
        </div>
      </div>
    </SettingsContext.Provider>
  );
}
