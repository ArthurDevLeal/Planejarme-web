import type { Discipline } from "@/components/steps/forms/2/types";
import type { Shortcut } from "@/components/steps/forms/3/types";
import type { Setup } from "@/components/steps/wizard-context";

/** O wizard lista de segunda a domingo; a API segue getUTCDay (0 = domingo). */
export const toApiWeekday = (wizardDay: number) => (wizardDay + 1) % 7;

/** Aceita "7,5", "7.5" e "25%". Vazio ou fora de 0..max vira undefined. */
export function parseBounded(value: string | undefined, max: number) {
  const text = value?.replace("%", "").replace(",", ".").trim();
  if (!text) return undefined;
  const parsed = Number(text);
  return Number.isFinite(parsed) && parsed >= 0 && parsed <= max ? parsed : undefined;
}

export function setupToUserUpdate(setup: Setup) {
  const changes = {
    course: setup.course?.trim() || undefined,
    institution: setup.institution?.trim() || undefined,
    passingScore: parseBounded(setup.average, 10),
    maxAbsencePct: parseBounded(setup.absenceLimit, 100),
    defaultGradingSystem: setup.averageType && (setup.averageType === "weighted" ? "WEIGHTED" as const : "ARITHMETIC" as const),
  };
  return Object.fromEntries(Object.entries(changes).filter(([, value]) => value !== undefined)) as Partial<typeof changes>;
}

export function disciplineToCreate(discipline: Discipline, userId: string, setup: Setup) {
  const timed = discipline.days.some((day) => discipline.times?.[day]?.startTime);
  return {
    name: discipline.name,
    workloadHours: Number.parseInt(discipline.hours, 10),
    userId,
    // A API exige ao menos um dia quando `days` é enviado.
    days: discipline.days.length > 0 ? discipline.days.map(toApiWeekday) : undefined,
    gradingSystem: setup.averageType === "weighted" ? "WEIGHTED" : undefined,
    schedules: timed
      ? discipline.days.map((day) => {
          const startTime = discipline.times?.[day]?.startTime || null;
          return { dayOfWeek: toApiWeekday(day), startTime, endTime: startTime && (discipline.times?.[day]?.endTime || null) };
        })
      : undefined,
  };
}

export function shortcutToMaterial(shortcut: Shortcut) {
  return {
    title: shortcut.name,
    url: /^https?:\/\//i.test(shortcut.link) ? shortcut.link : `https://${shortcut.link}`,
    type: "SHORTCUT",
  };
}
