"use client";

import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { setToken } from "@/lib/auth/token";
import { IconLoader2 } from "@tabler/icons-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { useSWRConfig } from "swr";

const ERRORS: Record<string, string> = {
  unavailable: "O login com esse serviço ainda não está disponível. Entre com e-mail e senha.",
  denied: "Você cancelou o acesso. Nada foi alterado na sua conta.",
  state: "A tentativa de login expirou ou foi aberta em outra aba. Tente de novo.",
  email:
    "Não recebemos um e-mail verificado da sua conta Google ou GitHub. Verifique o e-mail lá ou entre com e-mail e senha.",
  failed: "Não conseguimos concluir o login agora. Tente de novo em instantes.",
};

// Na hidratação o React usa o snapshot do servidor (""); o setTimeout força reler o # logo após montar.
function subscribeToHash(onChange: () => void) {
  const timer = setTimeout(onChange);
  window.addEventListener("hashchange", onChange);
  return () => {
    clearTimeout(timer);
    window.removeEventListener("hashchange", onChange);
  };
}

/** Recebe `#token=` ou `#error=` da API (fragmento: o token não vai para logs nem Referer). */
export function Status() {
  const hash = useSyncExternalStore(subscribeToHash, () => window.location.hash, () => "");
  const params = new URLSearchParams(hash.slice(1));
  const token = params.get("token");
  const isNew = params.get("new") === "1";
  const error = hash ? (token ? null : ERRORS[params.get("error") ?? ""] ?? ERRORS.failed) : null;
  const router = useRouter();
  const { mutate } = useSWRConfig();

  useEffect(() => {
    if (!token) return;
    window.history.replaceState(null, "", window.location.pathname);
    setToken(token);
    void mutate(() => true, undefined, { revalidate: false }).then(() =>
      router.replace(isNew ? "/steps/1" : "/dashboard/visao-hoje"),
    );
  }, [token, isNew, mutate, router]);

  return (
    <div className="flex w-full flex-col items-center gap-5 text-center">
      <Logo variant="compact" size="sm" />
      {error ? (
        <div role="alert" className="flex w-full flex-col gap-4">
          <h2 className="font-sans text-3xl font-medium tracking-tight text-foreground">Não foi possível entrar.</h2>
          <p className="text-sm text-muted-foreground">{error}</p>
          <Button nativeButton={false} render={<Link href="/auth/login" />} className="h-11">
            Voltar para o login
          </Button>
        </div>
      ) : (
        <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
          <IconLoader2 className="h-4 w-4 animate-spin" aria-hidden />
          Entrando na sua conta...
        </p>
      )}
    </div>
  );
}
