import Cookies from "js-cookie";

// Para onde voltar depois de entrar ou criar conta. Cookie, e não ?redirect=, porque o OAuth sai do site e volta sem a query.
const RETURN_TO_COOKIE = "return_to";

export function rememberReturnTo(path: string) {
  Cookies.set(RETURN_TO_COOKIE, path, { expires: 1 / 24, sameSite: "lax", secure: process.env.NODE_ENV === "production" });
}

/** Lê e apaga: o retorno vale uma vez. Só caminhos do próprio site. */
export function takeReturnTo(): string | undefined {
  const path = Cookies.get(RETURN_TO_COOKIE);
  Cookies.remove(RETURN_TO_COOKIE);
  return path && /^\/(?![/\\])/.test(path) ? path : undefined;
}
