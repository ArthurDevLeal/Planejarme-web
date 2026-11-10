"use client";

import { billingApi, disciplinesApi, materialsApi, usersApi } from "@/api/resources";
import { routes } from "@/api/routes";
import { toast } from "@/components/ui/toast";
import { markAccountConfigured } from "@/lib/auth/account-config";
import { disciplineToCreate, setupToUserUpdate, shortcutToMaterial } from "@/lib/wizard-payload";
import { ApiException } from "@/types/api";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useSWRConfig } from "swr";
import { useWizard } from "./wizard-context";

export function useFinishWizard() {
  const { setup, disciplines, shortcuts, savedIds } = useWizard();
  const router = useRouter();
  const { mutate } = useSWRConfig();
  const [isSaving, setIsSaving] = useState(false);

  async function finish() {
    setIsSaving(true);
    try {
      const { user } = await usersApi.context(routes.users.context);

      const changes = setupToUserUpdate(setup);
      if (Object.keys(changes).length > 0) await usersApi.update(user.id, changes);

      for (const discipline of disciplines) {
        if (savedIds.has(discipline.id)) continue;
        await disciplinesApi.create(disciplineToCreate(discipline, user.id, setup));
        savedIds.add(discipline.id);
      }
      // Atalhos são da central de arquivos, que é do Pro.
      const pro = shortcuts.length > 0 && (await billingApi.me(routes.billing.me)).plan === "PRO";
      if (shortcuts.length > 0 && !pro) {
        toast.add({ title: "Atalhos não foram salvos", description: "Atalhos fazem parte da central de arquivos, do plano Pro." });
      }
      for (const shortcut of pro ? shortcuts : []) {
        if (savedIds.has(shortcut.id)) continue;
        await materialsApi.create(shortcutToMaterial(shortcut));
        savedIds.add(shortcut.id);
      }

      markAccountConfigured();
      await mutate(() => true, undefined, { revalidate: false });
      router.push("/dashboard/visao-hoje");
    } catch (err) {
      setIsSaving(false);
      toast.add({
        type: "error",
        title: "Não foi possível salvar sua configuração",
        description: err instanceof ApiException ? err.message : "Tente novamente em instantes.",
      });
    }
  }

  return { finish, isSaving };
}
