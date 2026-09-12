import { apiClient } from "@/api/client";
import { invalidateUsersList } from "@/api/invalidate";
import useSWRMutation from "swr/mutation";

async function deleteUserFetcher(path: string) {
  return apiClient<null>(path, { method: "DELETE" });
}

export function useDeleteUser(userId: string) {
  const { trigger, isMutating, error } = useSWRMutation(`/users/${userId}`, deleteUserFetcher,{
      onSuccess: () => invalidateUsersList(),
    });

  return { deleteUser: trigger, isDeleting: isMutating, error };
}
