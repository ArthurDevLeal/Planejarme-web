"use client";
import useSWR, { useSWRConfig } from "swr";
import useSWRMutation from "swr/mutation";
import { invalidateResource, type ApiResource } from "@/api/invalidate";
import { ApiException, ErrorCode } from "@/types/api";
import type { SWRConfiguration } from "swr";

export function useApiQuery<T>(
  key: string | null,
  fetcher: (path: string) => Promise<T>,
  options?: SWRConfiguration<T, ApiException>,
) {
  const { mutate, ...query } = useSWR<T, ApiException>(key, fetcher, {
    errorRetryCount: 2,
    shouldRetryOnError: (error) =>
      error.errorCode !== ErrorCode.INVALID_RESPONSE &&
      (error.status === 0 || error.status >= 500 || error.status === 408),
    ...options,
  });
  return { ...query, refetch: mutate };
}

export function useApiMutation<Input = undefined, Output = unknown>(
  key: string,
  action: (input: Input) => Promise<Output>,
  resource?: ApiResource,
) {
  const { mutate } = useSWRConfig();
  return useSWRMutation<Output, ApiException, string, Input>(
    key,
    (_path, { arg }) => action(arg),
    {
      populateCache: false,
      revalidate: false,
      onSuccess: () => {
        if (resource) void invalidateResource(resource, mutate);
      },
    },
  );
}
