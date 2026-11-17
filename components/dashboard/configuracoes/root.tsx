"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { SettingsContext } from "./context";
import { SettingsNav } from "./nav";
import { ProfilePanel } from "./profile-panel";
import { SecurityPanel } from "./security-panel";
import { AccountDataCard } from "./account-data-card";
import { PreferencesPanel } from "./preferences-panel";
import { CalendarPanel } from "./calendar-panel";
import { SemestersPanel } from "./semesters-panel";
import { settingsSections, type SettingsSection } from "./sections";
import { PlanCard } from "@/components/dashboard/plan-card";
import { StorageUsage } from "@/components/dashboard/storage-usage";
import { useSettingsPage } from "@/hooks/use-settings-page";

export function SettingsRoot() {
  const screen = useSettingsPage();
  // ?secao=plano é o destino do botão "Fazer upgrade"; depois disso vale o que o usuário escolher no menu.
  const wanted = useSearchParams().get("secao");
  const [chosen, setSection] = useState<SettingsSection | null>(null);
  const section = chosen ?? settingsSections.find((item) => item.id === wanted)?.id ?? "perfil";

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
            {section === "plano" && (
              <>
                <PlanCard />
                <StorageUsage />
              </>
            )}
            {section === "semestres" && <SemestersPanel />}
            {section === "agenda" && <CalendarPanel />}
          </div>
        </div>
      </div>
    </SettingsContext.Provider>
  );
}
