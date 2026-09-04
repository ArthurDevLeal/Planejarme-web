"use client";

import { Register } from "@/components/auth/register";

export default function RegisterPage() {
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
