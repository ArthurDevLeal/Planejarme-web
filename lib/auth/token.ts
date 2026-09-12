import Cookies from 'js-cookie';

const TOKEN_KEY = 'auth_token';

export function setToken(token: string) {
  // secure: true em produção (https), sameSite evita CSRF básico
  Cookies.set(TOKEN_KEY, token, {
    expires: 7,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
  });
}

export function getToken(): string | undefined {
  return Cookies.get(TOKEN_KEY);
}

export function removeToken() {
  Cookies.remove(TOKEN_KEY);
}