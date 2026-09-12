import useSWRMutation from 'swr/mutation';
import * as v from 'valibot';
import { setToken } from '@/lib/auth/token';
import { apiClient } from '@/api/client';
import { SignInInput, signInResponseSchema, signInSchema } from '@/schemas/auth-schema';

async function signInFetcher(path: string, { arg }: { arg: SignInInput }) {
  const payload = v.parse(signInSchema, arg);

  const data = await apiClient(path, {
    method: 'POST',
    body: JSON.stringify(payload),
    skipAuth: true,
  });

  const { token } = v.parse(signInResponseSchema, data);
  setToken(token);
  return token;
}

export function useSignIn() {
  const { trigger, isMutating, error } = useSWRMutation('/auth/signin', signInFetcher);

  return { signIn: trigger, isSigningIn: isMutating, error };
}