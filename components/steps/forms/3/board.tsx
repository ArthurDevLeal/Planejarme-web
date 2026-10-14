"use client";

import { useMaterialsByUser } from "@/hooks/use-materials";
import { materialsApi } from "@/api/resources";
import { routes } from "@/api/routes";
import { useSWRConfig } from "swr";
import { toast } from "@/components/ui/toast";
import { markAccountConfigured } from "@/lib/auth/account-config";
import Footer from "../../footer";
import { ShortcutCard } from "./card";
import { ShortcutForm } from "./form";
import type { Shortcut } from "./types";
import { IconLink, IconLoader2 } from "@tabler/icons-react";

export function ShortcutBoard() {
  const { materials, isLoading } = useMaterialsByUser("me");
  const { mutate } = useSWRConfig();

  const shortcuts: Shortcut[] = (materials ?? [])
    .filter((m) => m.type === "SHORTCUT" || m.type === "LINK")
    .map((m) => ({
      id: m.id,
      name: m.title,
      link: m.url ?? "",
    }));

  async function addShortcut(values: { name: string; link: string }) {
    const previousMaterials = materials;
    const tempId = `temp-${crypto.randomUUID()}`;
    const provisional = {
      id: tempId,
      title: values.name.trim(),
      url: values.link.trim(),
      type: "SHORTCUT" as const,
      fileSizeMb: null,
      mimeType: null,
      disciplineId: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Atualização otimista
    await mutate(
      routes.materials.byUser("me"),
      [provisional, ...(previousMaterials ?? [])],
      false,
    );

    try {
      await materialsApi.create({
        title: values.name.trim(),
        url: values.link.trim(),
        type: "SHORTCUT",
      });
      markAccountConfigured();
      await mutate(routes.materials.byUser("me"));
      toast.add({
        type: "success",
        title: "Atalho adicionado!",
        description: `${values.name} foi salvo nos seus atalhos.`,
      });
    } catch {
      // Rollback se falhar
      await mutate(routes.materials.byUser("me"), previousMaterials, false);
      toast.add({
        type: "error",
        title: "Erro ao adicionar",
        description: "Não foi possível cadastrar o atalho. A alteração foi desfeita.",
      });
    }
  }

  async function removeShortcut(id: string) {
    const previousMaterials = materials;

    // Atualização otimista
    await mutate(
      routes.materials.byUser("me"),
      (previousMaterials ?? []).filter((m) => m.id !== id),
      false,
    );

    try {
      await materialsApi.remove(id);
      await mutate(routes.materials.byUser("me"));
      toast.add({
        type: "success",
        title: "Atalho removido",
        description: "O atalho foi excluído com sucesso.",
      });
    } catch {
      // Rollback se falhar
      await mutate(routes.materials.byUser("me"), previousMaterials, false);
      toast.add({
        type: "error",
        title: "Erro ao remover",
        description: "Não foi possível remover o atalho. A alteração foi desfeita.",
      });
    }
  }

  return (
    <section className="flex w-full max-w-200 flex-col gap-5" aria-label="Cadastro de atalhos">
      <ShortcutForm onAdd={addShortcut} />

      {isLoading ? (
        <div className="flex h-28 items-center justify-center rounded-xl border border-dashed border-border/50">
          <IconLoader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      ) : shortcuts.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/60 p-8 text-center bg-card/40">
          <IconLink className="size-10 text-muted-foreground/50 mb-2" />
          <h3 className="text-sm font-semibold text-foreground">Nenhum atalho salvo ainda</h3>
          <p className="text-xs text-muted-foreground max-w-sm mt-1">
            Cole seus links mais usados (WhatsApp, Drive, Classroom, Moodle) para acessá-los rapidamente depois.
          </p>
        </div>
      ) : (
        <div className="grid w-full grid-cols-1 gap-5 sm:grid-cols-2">
          {shortcuts.map((shortcut) => (
            <ShortcutCard key={shortcut.id} shortcut={shortcut} onRemove={removeShortcut} />
          ))}
        </div>
      )}

      <Footer actionLabel="Finalizar configuração" showSkip={false} />
    </section>
  );
}
