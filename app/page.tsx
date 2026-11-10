import { request } from "@/api/request";
import { routes } from "@/api/routes";
import { ACCOUNT_CONFIGURED_COOKIE, isAccountConfigured } from "@/lib/auth/account-config";
import { userContextSchema } from "@/schemas/dashboard/dashboard-schema";
import { cookies } from "next/headers";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Landing } from "@/components/landing";

const description = "Disciplinas, provas, tarefas e arquivos do semestre no mesmo lugar. O Planejar.me mostra o que vence hoje e calcula quanto falta para você passar.";

export const metadata: Metadata = {
  title: { absolute: "Planejar.me: notas, faltas e prazos da faculdade em um lugar só" },
  description,
  alternates: { canonical: "/" },
  openGraph: { type: "website", locale: "pt_BR", siteName: "Planejar.me", title: "Notas, faltas e prazos da faculdade em um lugar só", description, url: "/" },
  twitter: { card: "summary_large_image", title: "Notas, faltas e prazos da faculdade em um lugar só", description },
};

export default async function Page() {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;
  // Visitante vê a landing; quem tem sessão segue para o painel (ou para o onboarding).
  if (!token) return <Landing />;

  let configured = cookieStore.get(ACCOUNT_CONFIGURED_COOKIE)?.value === "true";
  if (!configured) {
    try {
      const data = await request(routes.users.context, userContextSchema, {
        headers: { Authorization: `Bearer ${token}` }, cache: "no-store", signal: AbortSignal.timeout(5_000),
      });
      configured = isAccountConfigured({
        course: data?.user?.course,
        institution: data?.user?.institution,
        disciplinesCount: data?.disciplineCount,
      });
    } catch {
    }
  }

  redirect(configured ? "/dashboard/visao-hoje" : "/steps/1");
}
