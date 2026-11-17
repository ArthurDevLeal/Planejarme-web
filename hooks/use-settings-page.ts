"use client";

import { useMemo, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { usersApi } from "@/api/resources";
import { routes } from "@/api/routes";
import { useApiMutation } from "@/hooks/use-api";
import { useUserDashboard } from "@/hooks/use-user-dashboard";
import { useCopyDisciplines, useCreateSemester, useSetCurrentSemester } from "@/hooks/use-semesters";
import { toast } from "@/components/ui/toast";
import { formatISODate, toISODate, addMonthsISO } from "@/lib/date";
import { ApiException } from "@/types/api";
import type { Dashboard } from "@/schemas/dashboard/dashboard-schema";
import type { SemesterItem } from "@/schemas/dashboard/semester-schema";

export interface SettingsProfileForm {
  name: string;
  email: string;
  phone: string;
  course: string;
  institution: string;
}

export interface SettingsPreferencesForm {
  passingScore: string;
  maxAbsencePct: string;
  defaultGradingSystem: "ARITHMETIC" | "WEIGHTED";
  roundingMode: "NEAREST" | "UP" | "DOWN";
  /** "true" | "false": avisos de risco também por e-mail. */
  riskEmails: string;
  /** "true" | "false": resumo semanal por e-mail. */
  weeklyEmails: string;
}

function emptyProfile(): SettingsProfileForm {
  return { name: "", email: "", phone: "", course: "", institution: "" };
}

function emptyPreferences(): SettingsPreferencesForm {
  return { passingScore: "7", maxAbsencePct: "25", defaultGradingSystem: "ARITHMETIC", roundingMode: "NEAREST", riskEmails: "true", weeklyEmails: "true" };
}

function profileFromDashboard(base: Dashboard | undefined): SettingsProfileForm {
  if (!base) return emptyProfile();
  return {
    name: base.user?.name ?? "",
    email: base.user?.email ?? "",
    phone: base.user?.phone ?? "",
    course: base.user?.course ?? "",
    institution: base.user?.institution ?? "",
  };
}

function preferencesFromDashboard(base: Dashboard | undefined): SettingsPreferencesForm {
  if (!base) return emptyPreferences();
  const user = base.user as { defaultGradingSystem?: string | null } | undefined;
  return {
    passingScore: String(base.user?.passingScore ?? 7),
    maxAbsencePct: String(base.user?.maxAbsencePct ?? 25),
    defaultGradingSystem: user?.defaultGradingSystem === "WEIGHTED" ? "WEIGHTED" : "ARITHMETIC",
    roundingMode: base.user?.roundingMode ?? "NEAREST",
    riskEmails: String(base.user?.riskEmails ?? true),
    weeklyEmails: String(base.user?.weeklyEmails ?? true),
  };
}

function isBlank(value: string) {
  return value.trim().length === 0;
}

function messageOf(error: unknown, fallback: string) {
  return error instanceof ApiException ? error.message : fallback;
}

export function useSettingsPage() {
  const router = useRouter();
  const { dashboard, isLoading, error, refetch } = useUserDashboard();
  const base = dashboard;
  const userId = base?.user?.id ?? "me";

  const semesters = useMemo<SemesterItem[]>(() => base?.semesters ?? [], [base?.semesters]);
  const currentSemester = useMemo(
    () => semesters.find((semester) => semester.isCurrent) ?? null,
    [semesters],
  );
  const activeSemesterId = currentSemester?.id ?? semesters[0]?.id ?? null;

  const [profile, setProfile] = useState<SettingsProfileForm>(() =>
    profileFromDashboard(dashboard),
  );
  const [preferences, setPreferences] = useState<SettingsPreferencesForm>(() =>
    preferencesFromDashboard(dashboard),
  );
  const [formLoaded, setFormLoaded] = useState(Boolean(dashboard));
  if (dashboard && !formLoaded) {
    setFormLoaded(true);
    setProfile(profileFromDashboard(dashboard));
    setPreferences(preferencesFromDashboard(dashboard));
  }
  const [profileDirty, setProfileDirty] = useState(false);
  const [preferencesDirty, setPreferencesDirty] = useState(false);

  function updateProfileField(field: keyof SettingsProfileForm, value: string) {
    setProfileDirty(true);
    setProfile((current) => ({ ...current, [field]: value }));
  }

  function updatePreferencesField(
    field: keyof SettingsPreferencesForm,
    value: string,
  ) {
    setPreferencesDirty(true);
    setPreferences((current) => ({ ...current, [field]: value }));
  }

  const [profileError, setProfileError] = useState<string | null>(null);
  const [preferencesError, setPreferencesError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [semesterError, setSemesterError] = useState<string | null>(null);
  const [copyError, setCopyError] = useState<string | null>(null);

  const { trigger: updateProfile, isMutating: isSavingProfile } = useApiMutation(
    routes.users.byId(userId),
    (input: Parameters<typeof usersApi.update>[1]) => usersApi.update(userId, input),
    "users",
  );

  const { trigger: updatePreferences, isMutating: isSavingPreferences } = useApiMutation(
    routes.users.byId(userId),
    (input: Parameters<typeof usersApi.update>[1]) => usersApi.update(userId, input),
    "users",
  );

  const { trigger: changePassword, isMutating: isChangingPassword } = useApiMutation(
    routes.users.password,
    (input: { currentPassword: string; newPassword: string }) =>
      usersApi.changePassword(input),
    "users",
  );

  const { createSemester, isCreating: isCreatingSemester } = useCreateSemester();
  const { setCurrentSemester, isSwitching: isSwitchingSemester } = useSetCurrentSemester();
  const { copyDisciplines, isCopying: isCopyingDisciplines } = useCopyDisciplines();

  async function saveProfile() {
    setProfileError(null);
    if (isBlank(profile.name)) {
      setProfileError("Informe seu nome.");
      return false;
    }
    try {
      await updateProfile({
        name: profile.name.trim(),
        email: profile.email.trim(),
        phone: profile.phone.trim(),
        course: profile.course.trim(),
        institution: profile.institution.trim(),
      });
      setProfileDirty(false);
      toast.add({ title: "Perfil atualizado", description: "Seus dados foram salvos.", type: "success" });
      return true;
    } catch (caught) {
      const message = messageOf(caught, "Não foi possível salvar o perfil. Tente novamente.");
      setProfileError(message);
      toast.add({ title: "Erro ao salvar perfil", description: message, type: "error" });
      return false;
    }
  }

  async function savePreferences() {
    setPreferencesError(null);
    const passingScore = Number(preferences.passingScore.replace(",", "."));
    const maxAbsencePct = Number(preferences.maxAbsencePct.replace(",", "."));
    if (!Number.isFinite(passingScore) || passingScore < 0 || passingScore > 10) {
      setPreferencesError("A média para aprovação precisa estar entre 0 e 10.");
      return false;
    }
    if (!Number.isFinite(maxAbsencePct) || maxAbsencePct < 0 || maxAbsencePct > 100) {
      setPreferencesError("O limite de faltas precisa estar entre 0% e 100%.");
      return false;
    }
    try {
      await updatePreferences({
        passingScore,
        maxAbsencePct,
        defaultGradingSystem: preferences.defaultGradingSystem,
        roundingMode: preferences.roundingMode,
        riskEmails: preferences.riskEmails === "true",
        weeklyEmails: preferences.weeklyEmails === "true",
      });
      setPreferencesDirty(false);
      toast.add({ title: "Preferências salvas", description: "As regras acadêmicas foram atualizadas.", type: "success" });
      return true;
    } catch (caught) {
      const message = messageOf(caught, "Não foi possível salvar as preferências. Tente novamente.");
      setPreferencesError(message);
      toast.add({ title: "Erro ao salvar preferências", description: message, type: "error" });
      return false;
    }
  }

  async function submitPassword(currentPassword: string, newPassword: string) {
    setPasswordError(null);
    if (currentPassword === newPassword) {
      setPasswordError("A nova senha precisa ser diferente da senha atual.");
      return false;
    }
    try {
      await changePassword({ currentPassword, newPassword });
      toast.add({
        title: "Senha alterada",
        description: "Use a nova senha no próximo acesso.",
        type: "success",
      });
      return true;
    } catch (caught) {
      const message = messageOf(caught, "Não foi possível alterar a senha. Tente novamente.");
      setPasswordError(message);
      toast.add({ title: "Erro ao alterar senha", description: message, type: "error" });
      return false;
    }
  }

  async function switchSemester(semesterId: string) {
    setSemesterError(null);
    if (semesterId === activeSemesterId) return false;
    try {
      await setCurrentSemester(semesterId);
      await refetch();
      router.push("/dashboard/visao-hoje");
      return true;
    } catch (caught) {
      const message = messageOf(caught, "Não foi possível trocar de semestre. Tente novamente.");
      setSemesterError(message);
      toast.add({ title: "Erro ao trocar de semestre", description: message, type: "error" });
      return false;
    }
  }

  async function addSemester(input: {
    name: string;
    startDate: string;
    endDate: string;
    makeCurrent: boolean;
    copyDisciplineIds?: string[];
    copySchedules?: boolean;
  }) {
    setSemesterError(null);
    setCopyError(null);
    if (isBlank(input.name)) {
      setSemesterError("Informe o nome do semestre, por exemplo 2026.2.");
      return false;
    }
    if (!input.startDate || !input.endDate) {
      setSemesterError("Informe a data de início e a data de término do semestre.");
      return false;
    }
    if (input.endDate < input.startDate) {
      setSemesterError("A data de término não pode ser anterior à data de início.");
      return false;
    }

    let created: SemesterItem | undefined;
    try {
      created = await createSemester({
        name: input.name.trim(),
        startDate: input.startDate,
        endDate: input.endDate,
        isCurrent: input.makeCurrent,
        userId,
      });
    } catch (caught) {
      const message = messageOf(caught, "Não foi possível criar o semestre. Tente novamente.");
      setSemesterError(message);
      toast.add({ title: "Erro ao criar semestre", description: message, type: "error" });
      return false;
    }

    const shouldCopy =
      Boolean(input.copyDisciplineIds?.length) && Boolean(activeSemesterId);
    if (shouldCopy && created && activeSemesterId) {
      try {
        await copyDisciplines({
          sourceSemesterId: activeSemesterId,
          targetSemesterId: created.id,
          disciplineIds: input.copyDisciplineIds,
          copySchedules: input.copySchedules,
        });      } catch (caught) {
        const message = messageOf(
          caught,
          "O semestre foi criado, mas não foi possível copiar as disciplinas.",
        );
        setCopyError(message);
        toast.add({ title: "Semestre criado, cópia pendente", description: message, type: "warning" });
        await refetch();
        return true;
      }
    }

    await refetch();
    toast.add({
      title: "Semestre criado",
      description: input.makeCurrent
        ? "Ele já é o semestre em exibição."
        : "Você pode torná-lo atual quando quiser.",
      type: "success",
    });
    return true;
  }

  function openSemesterCopy() {
    return {
      sourceSemesterId: activeSemesterId,
      disciplines: base?.disciplines ?? [],
    };
  }

  const suggestDates = useCallback(() => {
    const start = toISODate(new Date());
    return { startDate: start, endDate: addMonthsISO(start, 6) };
  }, []);

  function formatRange(semester: SemesterItem) {
    const start = formatISODate(semester.startDate);
    const end = formatISODate(semester.endDate);
    if (!start && !end) return "Datas não definidas";
    return `${start || "—"} até ${end || "—"}`;
  }

  const pending =
    isSavingProfile ||
    isSavingPreferences ||
    isChangingPassword ||
    isCreatingSemester ||
    isSwitchingSemester ||
    isCopyingDisciplines;
  const loadError = error?.message ?? null;

  return {
    base,
    isLoading,
    loadError,
    semesters,
    currentSemester,
    activeSemesterId,
    disciplines: base?.disciplines ?? [],
    profile,
    profileDirty,
    updateProfileField,
    saveProfile,
    isSavingProfile,
    profileError,
    preferences,
    preferencesDirty,
    updatePreferencesField,
    savePreferences,
    isSavingPreferences,
    preferencesError,
    submitPassword,
    isChangingPassword,
    passwordError,
    resetPasswordError: () => setPasswordError(null),
    switchSemester,
    isSwitchingSemester,
    addSemester,
    isCreatingSemester,
    semesterError,
    copyError,
    openSemesterCopy,
    suggestDates,
    formatRange,
    pending,
  };
}

export type SettingsPageHook = ReturnType<typeof useSettingsPage>;
