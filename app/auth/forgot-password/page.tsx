"use client";

import { ForgotPassword } from "@/components/auth/forgot-password";

export default function ForgotPasswordPage() {
  return (
    <ForgotPassword.Root>
      <ForgotPassword.Header />
      <ForgotPassword.Form />
      <ForgotPassword.Footer />
    </ForgotPassword.Root>
  );
}
