"use client";

import { ResetPassword } from "@/components/auth/reset-password";
import { Suspense } from "react";

export default function ResetPasswordPage() {
  return (
    <ResetPassword.Root>
      <ResetPassword.Header />

      <Suspense>
        <ResetPassword.Form />
      </Suspense>

      <ResetPassword.Footer />
    </ResetPassword.Root>
  );
}
