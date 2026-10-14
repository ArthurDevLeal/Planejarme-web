"use client";

import { Register } from "@/components/auth/register";
import { getToken } from "@/lib/auth/token";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function RegisterPage() {
  const router = useRouter();

  useEffect(() => {
    if (getToken()) {
      router.replace("/dashboard/visao-hoje");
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
