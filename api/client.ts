import { ApiException, type ApiResponse } from '@/types/api';
import { getToken, removeToken } from '@/lib/auth/token';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL;

interface ApiClientOptions extends RequestInit {
  params?: Record<string, string>;
  skipAuth?: boolean;
}

export async function apiClient<T>(
  path: string,
  options: ApiClientOptions = {},
): Promise<T> {
  const { params, skipAuth, ...init } = options;
  const url = new URL(`${BASE_URL}${path}`);

  if (params) {
    Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value));
  }

  const token = skipAuth ? null : getToken();
  const res = await fetch(url.toString(), {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
      ...init.headers,
    },
  });

  const body: ApiResponse<T> = await res.json();

  if (res.status === 401) {
    removeToken();
  }

  if (!res.ok || !body.success) {
    throw new ApiException(body.message ?? 'Erro desconhecido', res.status);
  }

  return body.data as T;
}
