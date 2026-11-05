import { ErrorCode } from "@/types/api";
import { createApiException, createClientException } from "@/lib/api-errors";
import { getToken, removeToken } from "@/lib/auth/token";

function resolveUrl(path: string): URL {
  const envUrl = (process.env.NEXT_PUBLIC_API_URL || "").trim();
  const cleanBase = envUrl.replace(/\/+$/, "");
  const cleanPath = path.startsWith("/") ? path : `/${path}`;

  if (!cleanBase) {
    return new URL(cleanPath, typeof window !== "undefined" ? window.location.origin : "http://localhost:3000");
  }

  return new URL(`${cleanBase}${cleanPath}`);
}

export interface ApiClientOptions extends RequestInit {
  params?: Record<string, string>;
  skipAuth?: boolean;
}

export async function apiClient<T>(
  path: string,
  options: ApiClientOptions = {},
): Promise<T> {
  const { params, skipAuth, ...init } = options;
  const url = resolveUrl(path);

  if (params) {
    Object.entries(params).forEach(([key, value]) =>
      url.searchParams.set(key, value),
    );
  }

  const token = skipAuth ? null : getToken();
  const headers = new Headers(init.headers);
  if (!headers.has("Content-Type") && !(typeof FormData !== "undefined" && init.body instanceof FormData))
    headers.set("Content-Type", "application/json");
  if (token && !headers.has("Authorization"))
    headers.set("Authorization", `Bearer ${token}`);
  let res: Response;
  try {
    res = await fetch(url.toString(), {
      ...init,
      headers,
    });
  } catch (error) {
    // Cancelamentos intencionais continuam sendo identificados como tal.
    if (
      init.signal?.aborted ||
      (error instanceof Error && error.name === "AbortError")
    ) {
      throw error;
    }
    throw createClientException(ErrorCode.NETWORK_ERROR);
  }

  if (res.status === 401 && !skipAuth) {
    removeToken();
  }

  let body: unknown;
  try {
    body = await res.json();
  } catch (error) {
    if (
      init.signal?.aborted ||
      (error instanceof Error && error.name === "AbortError")
    ) {
      throw error;
    }
    if (!res.ok) throw createApiException(res.status, null, { skipAuth });
    throw createClientException(ErrorCode.INVALID_RESPONSE, res.status);
  }

  if (!res.ok) {
    throw createApiException(res.status, body, { skipAuth });
  }

  if (
    body === null ||
    typeof body !== "object" ||
    !("success" in body) ||
    typeof body.success !== "boolean"
  ) {
    throw createClientException(ErrorCode.INVALID_RESPONSE, res.status);
  }

  if (!body.success) {
    throw createApiException(res.status, body, { skipAuth });
  }

  if (!("data" in body)) {
    throw createClientException(ErrorCode.INVALID_RESPONSE, res.status);
  }

  return body.data as T;
}
