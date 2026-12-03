import axios from "axios";
import { refreshTokens } from "@/features/auth/api/auth.api";
import { isDashboardUser } from "@/features/auth/hooks/useAuth";
import {
  readStoredRefreshToken,
  useAuthStore,
  writeStoredRefreshToken,
} from "@/features/auth/store/auth.store";
import { authApi } from "@/services/auth.service";

let inflight: Promise<void> | null = null;

async function run() {
  const stored = readStoredRefreshToken();
  const store = useAuthStore.getState();
  if (!stored) return;

  const version = store.sessionVersion;

  try {
    // One-time token: the new pair is saved (store subscription) before anything else.
    const tokens = await refreshTokens({ refresh_token: stored });

    if (
      typeof tokens?.access_token !== "string" ||
      typeof tokens?.refresh_token !== "string" ||
      !tokens.access_token ||
      !tokens.refresh_token
    ) {
      throw new Error("Invalid token response");
    }

    if (useAuthStore.getState().sessionVersion !== version) return;
    useAuthStore.getState().setTokens(tokens);

    const { data: profile } = await authApi.profile(tokens.access_token);

    // Same staff-session rules as login and the review actions.
    const mockMode = import.meta.env.MODE === "mock";
    const isMockAccount = !!profile?.email?.endsWith("@example.test");
    if (
      !isDashboardUser(profile) ||
      (mockMode && (!import.meta.env.DEV || !isMockAccount)) ||
      (!mockMode && isMockAccount)
    ) {
      throw new Error("Dashboard access denied");
    }

    if (useAuthStore.getState().sessionVersion !== version) return;
    useAuthStore.getState().setSession(tokens, profile);
  } catch (error) {
    // Server unreachable: keep the stored token so a later reload can still restore.
    if (axios.isAxiosError(error) && !error.response) return;

    if (useAuthStore.getState().sessionVersion === version) {
      useAuthStore.getState().clearSession();
      writeStoredRefreshToken(null);
    }
  }
}

/**
 * Brings the session back after a reload. Safe to call twice (StrictMode):
 * both callers share one request, so the one-time refresh token is spent once.
 */
export function restoreSession(): Promise<void> {
  if (!useAuthStore.getState().isRestoring) return Promise.resolve();
  inflight ??= run().finally(() => {
    useAuthStore.getState().finishRestoring();
    inflight = null;
  });
  return inflight;
}
