import Cookies from "js-cookie";

// Cookie gravado pelo proxy (proxy.ts) quando alguém chega por um link de afiliado; mesmo nome e formato de lá.
const REF_COOKIE = "ref";
const REF_PATTERN = /^[A-Za-z2-9]{8}$/;

export function getRef(): string | undefined {
  const value = Cookies.get(REF_COOKIE);
  return value && REF_PATTERN.test(value) ? value.toUpperCase() : undefined;
}

export const formatBRL = (cents: number) => (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
