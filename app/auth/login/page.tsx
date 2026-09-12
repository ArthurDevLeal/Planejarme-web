"use client";

import { Login } from "@/components/auth/login";
import { Suspense } from "react";

export default function LoginPage() {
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
