import { useMutation } from "@tanstack/react-query";
import { useAuthStore } from "../store/auth.store";

import {
  login as loginRequest,
  logout as logoutRequest,
  getProfile,
} from "../api/auth.api";

import type {
  LoginCredentials,
} from "../types/auth.types";

export interface DashboardUser {
  role: "ADMIN" | "EMPLOYEE";
}

export function isDashboardUser(
  user: unknown
): user is DashboardUser {
  return (
    typeof user === "object" &&
    user !== null &&
    "role" in user &&
    (user.role === "ADMIN" || user.role === "EMPLOYEE")
  );
}

export function useAuth() {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated
  );

  const loginMutation = useMutation({
    mutationFn: async (credentials: LoginCredentials) => {
      const version = useAuthStore.getState().sessionVersion;

      const tokens = await loginRequest(credentials);

      if (
        typeof tokens?.access_token !== "string" ||
        typeof tokens?.refresh_token !== "string" ||
        !tokens.access_token ||
        !tokens.refresh_token
      ) {
        throw new Error("Invalid token response");
      }

      try {
        const profile = await getProfile(tokens.access_token);

        if (!isDashboardUser(profile)) {
          throw new Error("Dashboard access denied");
        }

        if (useAuthStore.getState().sessionVersion !== version) {
          throw new Error("Session changed");
        }

        useAuthStore.getState().setSession(tokens, profile);

        return profile;
      } catch (error) {
        await logoutRequest(tokens.access_token).catch(
          () => undefined
        );

        throw error;
      }
    },
    retry: false,
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      const { accessToken, sessionVersion } =
        useAuthStore.getState();

      try {
        if (accessToken) {
          await logoutRequest(accessToken);
        }
      } finally {
        if (
          useAuthStore.getState().sessionVersion === sessionVersion
        ) {
          useAuthStore.getState().clearSession();
        }
      }
    },
    retry: false,
  });

  return {
    user: isDashboardUser(user) ? user : null,
    isAuthenticated,
    login: loginMutation.mutateAsync,
    logout: logoutMutation.mutateAsync,
    isLoggingIn: loginMutation.isPending,
    isLoggingOut: logoutMutation.isPending,
    loginError: loginMutation.error,
    logoutError: logoutMutation.error,
  };
}
