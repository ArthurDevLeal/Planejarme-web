import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { request } from "@/api/request";
import { routes } from "@/api/routes";
import { dashboardSchema, type Dashboard } from "@/schemas/dashboard/dashboard-schema";
import { ApiException } from "@/types/api";
import { academicDate } from "@/lib/academic-date";
import type { TodayDashboardInitialData } from "@/hooks/use-today-dashboard";

export async function getTodayDashboardInitialData(): Promise<TodayDashboardInitialData> {
  const token = (await cookies()).get("auth_token")?.value;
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
  return { initialData, initialError, initialDate: initialData?.today ?? academicDate() };
}
