import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { request } from "@/api/request";
import { routes } from "@/api/routes";
import { dashboardSchema } from "@/schemas/dashboard/dashboard-schema";
import { ACCOUNT_CONFIGURED_COOKIE, isAccountConfigured } from "@/lib/auth/account-config";

export default async function Page() {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;

  if (token) {
    const isConfiguredCookie = cookieStore.get(ACCOUNT_CONFIGURED_COOKIE)?.value;
    if (isConfiguredCookie === "true") {
      redirect("/dashboard/visao-hoje");
    }

    try {
      const initialData = await request(routes.users.dashboard("me"), dashboardSchema, {
        headers: { Authorization: `Bearer ${token}` }, cache: "no-store", signal: AbortSignal.timeout(5_000),
      });

      if (isAccountConfigured({
        course: initialData?.user?.course,
        institution: initialData?.user?.institution,
        disciplinesCount: initialData?.disciplines?.length,
      })) {
        redirect("/dashboard/visao-hoje");
      }
    } catch {
      // Se falhar a chamada, segue para o onboarding
    }

    redirect("/steps/1");
  }

  redirect("/auth/login");
}
