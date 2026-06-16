import Cookies from "js-cookie";
import { UserSession } from "@/types";

const SESSION_KEY = "productos_session";

export const saveSession = (session: UserSession): void => {
  Cookies.set(SESSION_KEY, JSON.stringify(session), {
    expires: 1, // 1 día
    sameSite: "strict",
  });
};

export const getSession = (): UserSession | null => {
  try {
    const raw = Cookies.get(SESSION_KEY);
    if (!raw) return null;
    const session: UserSession = JSON.parse(raw);
    // Verificar expiración
    if (new Date(session.expiracion) < new Date()) {
      clearSession();
      return null;
    }
    return session;
  } catch {
    return null;
  }
};

export const clearSession = (): void => {
  Cookies.remove(SESSION_KEY);
};

export const isAuthenticated = (): boolean => {
  return getSession() !== null;
};

export const getToken = (): string | null => {
  return getSession()?.token ?? null;
};
