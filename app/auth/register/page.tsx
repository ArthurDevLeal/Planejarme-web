"use client";

import { usersApi } from "@/api/resources";
import { routes } from "@/api/routes";
import { isAccountConfigured, markAccountConfigured } from "@/lib/auth/account-config";
import { Register } from "@/components/auth/register";
import { getToken } from "@/lib/auth/token";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function RegisterPage() {
  const router = useRouter();

  useEffect(() => {
    if (getToken()) {
      if (isAccountConfigured()) {
        router.replace("/dashboard/visao-hoje");
      } else {
        usersApi.context(routes.users.context).then((dashboard) => {
          if (isAccountConfigured({
            course: dashboard?.user?.course,
            institution: dashboard?.user?.institution,
            disciplinesCount: dashboard?.disciplineCount,
          })) {
            markAccountConfigured();
            router.replace("/dashboard/visao-hoje");
          } else {
            router.replace("/steps/1");
          }
        }).catch(() => {
          router.replace("/steps/1");
        });
      }
    }
  }, [router]);

  return (
    <Register.Root>
      <Register.Header />

      <Register.Form />

      <Register.Divisor />

      <Register.OAuth />

      <Register.Footer />
    </Register.Root>
  );
}
