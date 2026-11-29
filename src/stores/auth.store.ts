import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AuthTokens } from "@/types/auth.types";
import type { User } from "@/types/users.types";

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: User | null;
  /** يزيد عند كل دخول/خروج حتى لا يخلط الـ refresh بين جلستين */
  sessionVersion: number;
  /** بعد تسجيل الدخول: جلسة جديدة */
  setSession: (tokens: AuthTokens, user?: User | null) => void;
  /** بعد refresh: نفس الجلسة، توكنات جديدة */
  setTokens: (tokens: AuthTokens) => void;
  setUser: (user: User | null) => void;
  clearSession: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      user: null,
      sessionVersion: 0,
      setSession: (t, user = null) =>
        set((s) => ({
          accessToken: t.access_token,
          refreshToken: t.refresh_token,
          user,
          sessionVersion: s.sessionVersion + 1,
        })),
      setTokens: (t) =>
        set({ accessToken: t.access_token, refreshToken: t.refresh_token }),
      setUser: (user) => set({ user }),
      clearSession: () =>
        set((s) => ({
          accessToken: null,
          refreshToken: null,
          user: null,
          sessionVersion: s.sessionVersion + 1,
        })),
    }),
    { name: "eventbox.auth" }
  )
);
