"use client";

import { apiClient } from "@/api/client";
import { routes } from "@/api/routes";
import { removeToken, setToken } from "@/lib/auth/token";
import { signInResponseSchema, signInSchema, type SignInInput } from "@/schemas/auth/auth-schema";
import { useRouter } from "next/navigation";
import { mutate } from "swr";
import useSWRMutation from "swr/mutation";
import * as v from "valibot";

export function useSignIn() {
  const { trigger, isMutating, error } = useSWRMutation(
    routes.auth.signIn,
    async (path: string, { arg }: { arg: SignInInput }) => {
      const payload = v.parse(signInSchema, arg);
      const value = await apiClient(path, {
        method: "POST",
        body: JSON.stringify(payload),
        skipAuth: true,
      });
      const { token } = v.parse(signInResponseSchema, value);
      setToken(token);
      return token;
    },
  );

  return { signIn: trigger, isSigningIn: isMutating, error };
}

export function useSignOut() {
  const router = useRouter();

  function signOut() {
    removeToken();
    mutate(() => true, undefined, { revalidate: false });
    router.push("/auth/login");
  }

  return { signOut };
}
