import { NextRequest, NextResponse } from "next/server";

const PUBLIC_ROUTES = ["/auth", "/compartilhado", "/turma", "/steps", "/termos", "/privacidade", "/opengraph-image"];
const PUBLIC_ONLY_ROUTES = ["/auth/login", "/auth/register"];
const HOME_AUTENTICADO = "/dashboard/visao-hoje";

// Link de afiliado (?ref=CODIGO) em qualquer página: guarda o código por 30 dias; o último clique vale.
// O proxy não importa nada além de next/server; nome e formato do cookie se repetem em lib/referral.ts.
const REF_COOKIE = "ref";
const REF_PATTERN = /^[A-Za-z2-9]{8}$/;
const REF_MAX_AGE_SECONDS = 30 * 24 * 60 * 60;
function withRef(request: NextRequest, response: NextResponse) {
  const ref = request.nextUrl.searchParams.get("ref");
  if (ref && REF_PATTERN.test(ref)) {
    response.cookies.set(REF_COOKIE, ref.toUpperCase(), { maxAge: REF_MAX_AGE_SECONDS, path: "/", sameSite: "lax" });
  }
  return response;
}

export function proxy(request: NextRequest) {
  return withRef(request, route(request));
}

function route(request: NextRequest) {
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

  // Sem sessão, "/" é a landing. O resto do app pede login e volta para onde a pessoa queria ir,
  // com os parâmetros (é o que leva "Assinar o Pro" da landing até Plano e cobrança).
  if (!token && !isPublic && !isRoot) {
    const loginUrl = new URL("/auth/login", request.url);
    loginUrl.searchParams.set("redirect", pathname + request.nextUrl.search);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
