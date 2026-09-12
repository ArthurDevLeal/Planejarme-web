import { apiClient } from "@/api/client";
import { invalidateUsersList } from "@/api/invalidate";
import { CreateUserInput, createUserSchema, userSchema } from "@/schemas/user-schema";
import useSWRMutation from "swr/mutation";
import * as v from "valibot";

async function createUserFetcher(path: string, { arg }: { arg: CreateUserInput }) {
  const payload = v.parse(createUserSchema, arg);
  const data = await apiClient(path, {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return v.parse(userSchema, data);
}

export function useCreateUser() {
  const { trigger, isMutating, error, data } = useSWRMutation("/users", createUserFetcher, {
    onSuccess: () => invalidateUsersList(),
  });

  return { createUser: trigger, isCreating: isMutating, error, createdUser: data };
}
