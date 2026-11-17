"use client";

import { authApi } from "@/api/resources";
import { routes } from "@/api/routes";
import { resetAnalytics } from "@/lib/analytics/track";
import { removeToken, setToken } from "@/lib/auth/token";
import type { ForgotPasswordInput, ResetPasswordInput, SignInInput } from "@/schemas/auth/auth-schema";
import { useRouter } from "next/navigation";
import { useSWRConfig } from "swr";
import { useApiMutation } from "@/hooks/use-api";

export function useSignIn() {
  const { mutate } = useSWRConfig();
  const { trigger, isMutating, error, reset } = useApiMutation(
    routes.auth.signIn,
    async (input: SignInInput) => {
      const { token } = await authApi.signIn(input);
      await mutate(() => true, undefined, { revalidate: false });
      setToken(token);
      return token;
    },
  );

  return { signIn: trigger, isSigningIn: isMutating, error, reset };
}

export function useForgotPassword() {
  const { trigger, isMutating } = useApiMutation(
    routes.auth.forgotPassword,
    (input: ForgotPasswordInput) => authApi.forgotPassword(input),
  );
  return { requestReset: trigger, isRequesting: isMutating };
}

export function useResetPassword() {
  const { trigger, isMutating } = useApiMutation(
    routes.auth.resetPassword,
    (input: ResetPasswordInput) => authApi.resetPassword(input),
  );
  return { resetPassword: trigger, isResetting: isMutating };
}

export function useSignOut() {
  const router = useRouter();
  const { mutate } = useSWRConfig();

  async function signOut() {
    removeToken();
    resetAnalytics();
    await mutate(() => true, undefined, { revalidate: false });
    router.push("/auth/login");
  }

  return { signOut };
}
