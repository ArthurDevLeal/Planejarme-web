"use client";

import { SmoothBox } from "@/components/ui/smooth-box";
import { cn } from "@/lib/utils";
import { settingsSections, type SettingsSection } from "./sections";
import { useSettings } from "./context";

interface SettingsNavProps {
  active: SettingsSection;
  onSelect: (section: SettingsSection) => void;
}

/** Menu interno de seções, no padrão de duas colunas das configurações. */
export function SettingsNav({ active, onSelect }: SettingsNavProps) {
  const { base, currentSemester, formatRange } = useSettings();
  const userName = base?.user?.name ?? "";

  return (
    <nav
      aria-label="Seções das configurações"
      className="min-w-0 @4xl/dashboard:sticky @4xl/dashboard:top-0"
    >
      <SmoothBox
        radius={28}
        border={0}
        borderTop="transparent"
        borderBottom="transparent"
        fill="var(--card)"
        innerClassName="flex min-w-0 flex-col gap-2 px-3 py-4 sm:px-4"
      >
      <div className="flex items-center gap-3 px-2 pb-2">
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary"
        >
          {userName.trim() ? userName.trim().slice(0, 2).toUpperCase() : "?"}
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="truncate text-sm font-semibold">{userName || "Sua conta"}</span>
          <span className="truncate text-xs text-muted-foreground">
            {currentSemester
              ? `${currentSemester.name} · ${formatRange(currentSemester)}`
              : "Sem semestre ativo"}
          </span>
        </span>
      </div>

      <ul className="flex min-w-0 flex-col gap-1">
        {settingsSections.map(({ id, label, description, Icon }) => {
          const isActive = id === active;
          return (
            <li key={id} className="min-w-0">
              <button
                type="button"
                onClick={() => onSelect(id)}
                aria-current={isActive ? "true" : undefined}
                className={cn(
                  "flex w-full min-w-0 items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors",
                  isActive
                    ? "bg-primary/10 text-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <Icon
                  className={cn("size-5 shrink-0", isActive && "text-primary")}
                  aria-hidden="true"
                />
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-sm font-medium">{label}</span>
                  <span className="truncate text-xs text-muted-foreground">{description}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      </SmoothBox>
    </nav>
  );
}
