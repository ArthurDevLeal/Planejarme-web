import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { request } from "@/api/request";
import { routes } from "@/api/routes";
import { dashboardSchema, type Dashboard } from "@/schemas/dashboard/dashboard-schema";
import { ApiException } from "@/types/api";
import { academicDate } from "@/lib/academic-date";
import { ACCOUNT_CONFIGURED_COOKIE, isAccountConfigured } from "@/lib/auth/account-config";
import type { TodayDashboardInitialData } from "@/hooks/use-today-dashboard";

export async function getTodayDashboardInitialData(): Promise<TodayDashboardInitialData> {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;
  if (!token) redirect("/auth/session-expired");
  let initialData: Dashboard | undefined;
  let initialError: string | undefined;
  try {
    initialData = await request(routes.users.dashboard("me"), dashboardSchema, {
      headers: { Authorization: `Bearer ${token}` }, cache: "no-store", signal: AbortSignal.timeout(10_000),
    });
  } catch (error) {
    if (error instanceof ApiException && error.status === 401) redirect("/auth/session-expired");
    initialError = error instanceof ApiException ? error.message : "Não foi possível carregar o dashboard. Tente novamente.";
  }

  const isConfiguredCookie = cookieStore.get(ACCOUNT_CONFIGURED_COOKIE)?.value;
  const configured = isAccountConfigured({
    course: initialData?.user?.course,
    institution: initialData?.user?.institution,
    disciplinesCount: initialData?.disciplines?.length,
  }, isConfiguredCookie);

  if (initialData && !configured) {
    redirect("/steps/1");
  }

  return { initialData, initialError, initialDate: initialData?.today ?? academicDate() };
}
