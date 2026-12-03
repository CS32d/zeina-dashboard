import { create } from "zustand";
import type { AuthTokens } from "@/types/auth.types";
import type { User } from "@/types/users.types";

/**
 * Only the refresh token survives a page reload, and only in sessionStorage
 * (per tab, gone when the tab closes). The access token and the user stay in memory.
 * The backend accepts each refresh token once, so it must be rewritten on every rotation.
 */
const REFRESH_KEY = "zeina.session.rt";

export function readStoredRefreshToken(): string | null {
  try {
    return window.sessionStorage.getItem(REFRESH_KEY);
  } catch {
    return null;
  }
}

export function writeStoredRefreshToken(token: string | null) {
  try {
    if (token) window.sessionStorage.setItem(REFRESH_KEY, token);
    else window.sessionStorage.removeItem(REFRESH_KEY);
  } catch {
    /* storage blocked: the session simply will not survive a reload */
  }
}

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: User | null;
  isAuthenticated: boolean;
  sessionVersion: number;
  /** True on load while a stored refresh token is being exchanged for a session. */
  isRestoring: boolean;

  setSession: (tokens: AuthTokens, user: User) => void;
  setTokens: (tokens: AuthTokens) => void;
  setUser: (user: User | null) => void;
  clearSession: () => void;
  finishRestoring: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  refreshToken: null,
  user: null,
  isAuthenticated: false,
  sessionVersion: 0,
  isRestoring: readStoredRefreshToken() !== null,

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

  finishRestoring: () => set({ isRestoring: false }),
}));

// Keep the stored copy equal to the in-memory refresh token (login, rotation, logout).
useAuthStore.subscribe((state, previous) => {
  if (state.refreshToken !== previous.refreshToken) {
    writeStoredRefreshToken(state.refreshToken);
  }
});
