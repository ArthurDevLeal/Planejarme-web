import Cookies from "js-cookie";

export const ACCOUNT_CONFIGURED_COOKIE = "account_configured";

export interface AccountCheckData {
  course?: string | null;
  institution?: string | null;
  disciplinesCount?: number;
}

export function isAccountConfigured(data?: AccountCheckData, cookieValue?: string | null): boolean {
  if (cookieValue === "true") return true;
  if (typeof window !== "undefined" && Cookies.get(ACCOUNT_CONFIGURED_COOKIE) === "true") return true;

  if (!data) return false;

  if (typeof data.course === "string" && data.course.trim().length > 0) return true;
  if (typeof data.institution === "string" && data.institution.trim().length > 0) return true;
  if (typeof data.disciplinesCount === "number" && data.disciplinesCount > 0) return true;

  return false;
}

export function markAccountConfigured() {
  Cookies.set(ACCOUNT_CONFIGURED_COOKIE, "true", {
    expires: 365,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
  });
}
