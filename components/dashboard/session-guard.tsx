"use client";

import { useUserDashboard } from "@/hooks/use-user";
import { isAccountConfigured } from "@/lib/auth/account-config";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** As telas do painel são estáticas para abrir na hora, então sessão e cadastro são conferidos aqui. */
export function DashboardSessionGuard() {
  const router = useRouter();
  const { dashboard, error } = useUserDashboard("me");

  useEffect(() => {
    if (error?.status === 401) router.replace("/auth/session-expired");
  }, [error, router]);

  useEffect(() => {
    if (!dashboard) return;
    const { course, institution } = dashboard.user;
    if (!isAccountConfigured({ course, institution, disciplinesCount: dashboard.disciplines?.length })) {
      router.replace("/steps/1");
    }
  }, [dashboard, router]);

  return null;
}
