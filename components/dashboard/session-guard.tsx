"use client";

import { useUserContext } from "@/hooks/use-user";
import { isAccountConfigured } from "@/lib/auth/account-config";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** As telas do painel são estáticas para abrir na hora, então sessão e cadastro são conferidos aqui. */
export function DashboardSessionGuard() {
  const router = useRouter();
  const { context, error } = useUserContext();

  useEffect(() => {
    if (error?.status === 401) router.replace("/auth/session-expired");
  }, [error, router]);

  useEffect(() => {
    if (!context) return;
    const { course, institution } = context.user;
    if (!isAccountConfigured({ course, institution, disciplinesCount: context.disciplineCount })) {
      router.replace("/steps/1");
    }
  }, [context, router]);

  return null;
}
