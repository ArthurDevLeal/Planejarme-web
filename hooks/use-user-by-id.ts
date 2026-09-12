import { apiClient } from "@/api/client";
import { userSchema } from "@/schemas/user-schema";
import useSWR from "swr";
import * as v from "valibot";

export function useUserById(userId: string) {
  const { data, error, isLoading, mutate } = useSWR(`/users/${userId}`, (path: string) =>
    apiClient(path).then((data) => v.parse(userSchema, data)),
  );

  return { user: data, isLoading, error, refetch: mutate };
}
