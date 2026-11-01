"use client";

import { useState } from "react";
import { Card } from "@/components/dashboard/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { useSignOut } from "@/hooks/use-auth";
import { useDeleteUser, useExportUserData } from "@/hooks/use-user";
import { academicDate } from "@/lib/academic-date";
import { ApiException } from "@/types/api";
import { IconAlertTriangle, IconDownload, IconTrash } from "@tabler/icons-react";
import { SettingsField } from "./field";
import { settingsPillClass } from "./config";

/** RN23/RNF04: baixar todos os dados e excluir a conta de vez. */
export function AccountDataCard() {
  const { exportData, isExporting } = useExportUserData();
  const { deleteUser, isDeleting } = useDeleteUser();
  const { signOut } = useSignOut();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function handleExport() {
    try {
      const data = await exportData();
      const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = `planejarme-dados-${academicDate()}.json`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      toast.add({
        type: "error",
        title: "Não foi possível baixar seus dados",
        description: err instanceof ApiException ? err.message : "Tente novamente em instantes.",
      });
    }
  }

  function handleOpenChange(next: boolean) {
    if (isDeleting) return;
    setOpen(next);
    setPassword("");
    setError(null);
  }

  async function handleDelete() {
    setError(null);
    try {
      await deleteUser(password);
      toast.add({ type: "success", title: "Conta excluída", description: "Seus dados foram apagados." });
      await signOut();
    } catch (err) {
      setError(err instanceof ApiException ? err.message : "Não foi possível excluir a conta. Tente novamente.");
    }
  }

  return (
    <Card aria-label="Seus dados">
      <Card.Header>
        <Card.Title>Seus dados</Card.Title>
        <Card.Description>
          Baixe tudo o que está na sua conta em um arquivo JSON, ou exclua a conta e todo o histórico.
        </Card.Description>
      </Card.Header>

      <div className="flex flex-wrap items-center justify-end gap-3">
        <Button type="button" variant="destructive" onClick={() => setOpen(true)}>
          <IconTrash className="h-4 w-4" />
          Excluir conta
        </Button>
        <Button type="button" variant="outline" onClick={() => void handleExport()} disabled={isExporting}>
          <IconDownload className="h-4 w-4" />
          {isExporting ? "Preparando..." : "Baixar meus dados"}
        </Button>
      </div>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="max-w-md">
          <DialogHeader className="gap-2">
            <div className="flex size-10 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <IconAlertTriangle className="size-5" />
            </div>
            <DialogTitle className="text-lg font-semibold">Excluir conta</DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              Disciplinas, notas, faltas, tarefas e arquivos serão apagados de vez. Não dá para desfazer. Se quiser
              guardar uma cópia, baixe seus dados antes. Entrou com Google ou GitHub e não tem senha? Crie uma em
              &quot;Esqueci minha senha&quot; na tela de login.
            </DialogDescription>
          </DialogHeader>

          <form
            id="delete-account-form"
            onSubmit={(event) => {
              event.preventDefault();
              void handleDelete();
            }}
          >
            <SettingsField label="Digite sua senha para confirmar" htmlFor="delete-account-password" error={error}>
              <Input
                id="delete-account-password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                aria-invalid={Boolean(error)}
                disabled={isDeleting}
                className={settingsPillClass}
              />
            </SettingsField>
          </form>

          <DialogFooter className="flex gap-2 sm:justify-end">
            <Button type="button" variant="outline" disabled={isDeleting} onClick={() => handleOpenChange(false)}>
              Cancelar
            </Button>
            <Button
              type="submit"
              form="delete-account-form"
              variant="destructive"
              disabled={isDeleting || password.length === 0}
            >
              <IconTrash className="size-4" />
              {isDeleting ? "Excluindo..." : "Excluir conta"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
