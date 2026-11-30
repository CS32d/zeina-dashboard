import { useMutation } from "@tanstack/react-query";
import { useAuthStore } from "../store/auth.store";
import { authApi } from "@/services/auth.service";
import type { User } from "@/types/users.types";
import type { LoginInput } from "@/schemas/auth.schema";

export type DashboardUser = User & {
  role: "ADMIN" | "EMPLOYEE";
};

export function isDashboardUser(
  user: User | null
): user is DashboardUser {
  return (
    !!user &&
    (user.role === "ADMIN" || user.role === "EMPLOYEE") &&
    user.isActive !== false
  );
}

export function useLogin() {
  return useMutation({
    mutationFn: async (credentials: LoginInput) => {
      const version = useAuthStore.getState().sessionVersion;

      const response = await authApi.login(credentials);
      const tokens = response.data;

      if (
        typeof tokens?.access_token !== "string" ||
        typeof tokens?.refresh_token !== "string" ||
        !tokens.access_token ||
        !tokens.refresh_token
      ) {
        throw new Error("Invalid token response");
      }

      try {
        const { data: profile } = await authApi.profile(
          tokens.access_token
        );

        if (!isDashboardUser(profile)) {
          throw new Error("Dashboard access denied");
        }

        if (
          useAuthStore.getState().sessionVersion !== version
        ) {
          throw new Error("Session changed");
        }

        useAuthStore.getState().setSession(tokens, profile);

        return profile;
      } catch (error) {
        await authApi
          .logout(tokens.access_token)
          .catch(() => undefined);

        throw error;
      }
    },
    retry: false,
  });
}

export function useLogout() {
  return useMutation({
    mutationFn: async () => {
      const { accessToken, sessionVersion } =
        useAuthStore.getState();

      try {
        if (accessToken) {
          await authApi.logout(accessToken);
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
}

export function useAuth() {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated
  );

  const loginMutation = useLogin();
  const logoutMutation = useLogout();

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
