import { apiClient } from '@/api/client';
import { userSchema } from '@/schemas/user-schema';
import useSWR from 'swr';
import * as v from 'valibot';

const usersListSchema = v.array(userSchema);

interface UseUsersParams {
  page?: number;
  limit?: number;
  search?: string;
}

async function usersFetcher(path: string) {
  const data = await apiClient(path);
  return v.parse(usersListSchema, data);
}

export function useUsers(params: UseUsersParams = {}) {
  const { page = 1, limit = 20, search } = params;

  const query = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    ...(search ? { search } : {}),
  });

  const key = `/users?${query.toString()}`;

  const { data, error, isLoading, isValidating, mutate } = useSWR(key, usersFetcher);

  return {
    users: data,
    isLoading,
    isValidating,
    error,
    refetch: mutate,
  };
}