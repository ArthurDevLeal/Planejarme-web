"use client";

import { Login } from "@/components/auth/login";
import { getToken } from "@/lib/auth/token";
import { useRouter } from "next/navigation";
import { Suspense, useEffect } from "react";

export default function LoginPage() {
  const router = useRouter();

  useEffect(() => {
    if (getToken()) {
      router.replace("/dashboard/visao-hoje");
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
