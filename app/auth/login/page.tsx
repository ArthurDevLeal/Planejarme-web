"use client";

import { usersApi } from "@/api/resources";
import { isAccountConfigured, markAccountConfigured } from "@/lib/auth/account-config";
import { Login } from "@/components/auth/login";
import { getToken } from "@/lib/auth/token";
import { useRouter } from "next/navigation";
import { Suspense, useEffect } from "react";

export default function LoginPage() {
  const router = useRouter();

  useEffect(() => {
    if (getToken()) {
      if (isAccountConfigured()) {
        router.replace("/dashboard/visao-hoje");
      } else {
        usersApi.dashboard("me").then((dashboard) => {
          if (isAccountConfigured({
            course: dashboard?.user?.course,
            institution: dashboard?.user?.institution,
            disciplinesCount: dashboard?.disciplines?.length,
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
    <Login.Root>
      <Login.Header />

      <Suspense>
        <Login.Form />
      </Suspense>

      <Login.Divisor />

      <Login.oAuth />
      <Login.Footer />
    </Login.Root>
  );
}
