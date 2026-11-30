import { create } from "zustand";
import type { AuthTokens } from "@/types/auth.types";
import type { User } from "@/types/users.types";

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: User | null;
  isAuthenticated: boolean;
  sessionVersion: number;

  setSession: (tokens: AuthTokens, user: User) => void;
  setTokens: (tokens: AuthTokens) => void;
  setUser: (user: User | null) => void;
  clearSession: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  refreshToken: null,
  user: null,
  isAuthenticated: false,
  sessionVersion: 0,

  setSession: (tokens, user) =>
    set((state) => ({
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      user,
      isAuthenticated: true,
      sessionVersion: state.sessionVersion + 1,
    })),

  setTokens: (tokens) =>
    set({
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
    }),

  setUser: (user) => set({ user }),

  clearSession: () =>
    set((state) => ({
      accessToken: null,
      refreshToken: null,
      user: null,
      isAuthenticated: false,
      sessionVersion: state.sessionVersion + 1,
    })),
}));
