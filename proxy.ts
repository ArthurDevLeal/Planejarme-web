import { NextRequest, NextResponse } from "next/server";

const PUBLIC_ROUTES = [
  "/auth/login",
  "/auth/register",
  "/auth/session-expired",
  "/steps",
];
const HOME_AUTENTICADO = "/dashboard/visao-hoje";

export function proxy(request: NextRequest) {
  const token = request.cookies.get("auth_token")?.value;
  const isAccountConfiguredCookie = request.cookies.get("account_configured")?.value === "true";
  const { pathname } = request.nextUrl;

  const isRoot = pathname === "/";
  const isAuthRoute = pathname === "/auth" || pathname.startsWith("/auth/");
  const isPublic = PUBLIC_ROUTES.some((route) => pathname.startsWith(route));

  if (token && isAuthRoute) {
    const destination = isAccountConfiguredCookie ? HOME_AUTENTICADO : "/steps/1";
    return NextResponse.redirect(new URL(destination, request.url));
  }

  if (token && isRoot) {
    if (isAccountConfiguredCookie) {
      return NextResponse.redirect(new URL(HOME_AUTENTICADO, request.url));
    }
    // Deixa prosseguir para app/page.tsx validar dados do usuário no servidor
    return NextResponse.next();
  }

  if (!token && !isPublic) {
    const loginUrl = new URL("/auth/login", request.url);
    if (!isRoot) loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
