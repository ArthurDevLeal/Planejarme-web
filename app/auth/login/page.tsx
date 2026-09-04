"use client";

import { Login } from "@/components/auth/login";

export default function LoginPage() {
  return (
    <Login.Root>
      <Login.Header />

      <Login.Form />

      <Login.Divisor />

      <Login.oAuth />
      <Login.Footer />
    </Login.Root>
  );
}
