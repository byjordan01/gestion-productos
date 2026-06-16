"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { authApi } from "@/lib/api";
import { saveSession, getSession, clearSession } from "@/lib/auth";
import type { LoginDto, RegisterDto, UserSession } from "@/types";

export function useAuth() {
  const router = useRouter();
  const [session, setSession] = useState<UserSession | null>(null);
  const [loading, setLoading] = useState(false);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    const s = getSession();
    setSession(s);
    setInitialized(true);
  }, []);

  const login = useCallback(
    async (dto: LoginDto) => {
      setLoading(true);
      try {
        const res = await authApi.login(dto);
        if (res.exitoso && res.data) {
          saveSession(res.data);
          setSession(res.data);
          router.push("/products");
          return { ok: true };
        }
        return { ok: false, message: res.mensaje };
      } catch (err: unknown) {
        const msg =
          (err as { response?: { data?: { mensaje?: string } } })?.response
            ?.data?.mensaje ?? "Error al iniciar sesión";
        return { ok: false, message: msg };
      } finally {
        setLoading(false);
      }
    },
    [router]
  );

  const register = useCallback(
    async (dto: RegisterDto) => {
      setLoading(true);
      try {
        const res = await authApi.register(dto);
        if (res.exitoso && res.data) {
          saveSession(res.data);
          setSession(res.data);
          router.push("/products");
          return { ok: true };
        }
        return { ok: false, message: res.mensaje };
      } catch (err: unknown) {
        const errData = (
          err as { response?: { data?: { mensaje?: string; errores?: string[] } } }
        )?.response?.data;
        const msg =
          errData?.errores?.join(", ") ??
          errData?.mensaje ??
          "Error al registrarse";
        return { ok: false, message: msg };
      } finally {
        setLoading(false);
      }
    },
    [router]
  );

  const logout = useCallback(() => {
    clearSession();
    setSession(null);
    router.push("/login");
  }, [router]);

  return { session, loading, initialized, login, register, logout };
}
