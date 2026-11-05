import { NextRequest, NextResponse } from "next/server";

// /compartilhado é o link temporário: quem recebe não precisa de conta.
const PUBLIC_ROUTES = ["/auth", "/compartilhado", "/steps"];
const PUBLIC_ONLY_ROUTES = ["/auth/login", "/auth/register"];
const HOME_AUTENTICADO = "/dashboard/visao-hoje";

export function proxy(request: NextRequest) {
  const token = request.cookies.get("auth_token")?.value;
  const isAccountConfiguredCookie = request.cookies.get("account_configured")?.value === "true";
  const { pathname } = request.nextUrl;

  const isRoot = pathname === "/";
  const isPublic = PUBLIC_ROUTES.some((route) => pathname === route || pathname.startsWith(`${route}/`));
  const isPublicOnly = PUBLIC_ONLY_ROUTES.some((route) => pathname.startsWith(route));

  if (token && isPublicOnly) {
    const destination = isAccountConfiguredCookie ? HOME_AUTENTICADO : "/steps/1";
    return NextResponse.redirect(new URL(destination, request.url));
  }

  if (token && isRoot && isAccountConfiguredCookie) {
    return NextResponse.redirect(new URL(HOME_AUTENTICADO, request.url));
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
