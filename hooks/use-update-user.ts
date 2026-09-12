import { apiClient } from '@/api/client';
import { invalidateUsersList } from '@/api/invalidate';
import { UpdateUserInput, updateUserSchema, userSchema } from '@/schemas/user-schema';
import useSWRMutation from 'swr/mutation';
import * as v from 'valibot';

async function updateUserFetcher(
  path: string,
  { arg }: { arg: UpdateUserInput }
) {
  const payload = v.parse(updateUserSchema, arg);
  const data = await apiClient(path, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return v.parse(userSchema, data);
}

export function useUpdateUser(userId: string) {
  const { trigger, isMutating, error, data } = useSWRMutation(
    `/users/${userId}`,
    updateUserFetcher,{
      onSuccess: () => invalidateUsersList(),
    }
  );

  return { updateUser: trigger, isUpdating: isMutating, error, updatedUser: data };
}