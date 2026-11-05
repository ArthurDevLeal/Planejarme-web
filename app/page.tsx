import { request } from "@/api/request";
import { routes } from "@/api/routes";
import { ACCOUNT_CONFIGURED_COOKIE, isAccountConfigured } from "@/lib/auth/account-config";
import { dashboardSchema } from "@/schemas/dashboard/dashboard-schema";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function Page() {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;
  if (!token) redirect("/auth/login");

  let configured = cookieStore.get(ACCOUNT_CONFIGURED_COOKIE)?.value === "true";
  if (!configured) {
    try {
      const data = await request(routes.users.dashboard("me"), dashboardSchema, {
        headers: { Authorization: `Bearer ${token}` }, cache: "no-store", signal: AbortSignal.timeout(5_000),
      });
      configured = isAccountConfigured({
        course: data?.user?.course,
        institution: data?.user?.institution,
        disciplinesCount: data?.disciplines?.length,
      });
    } catch {
      // Se a chamada falhar, segue para o onboarding.
    }
  }

  redirect(configured ? "/dashboard/visao-hoje" : "/steps/1");
}
