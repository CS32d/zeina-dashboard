import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authApi } from "@/services/auth.service";
import { useAuthStore } from "@/stores/auth.store";
import type { LoginInput } from "@/schemas/auth.schema";

export function useLogin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (d: LoginInput) => {
      const r = await authApi.login(d);
      useAuthStore.getState().setSession(r.data);
      const me = await authApi.profile();
      useAuthStore.getState().setUser(me.data);
      return me.data;
    },
    onSuccess: () => qc.invalidateQueries(),
  });
}

export function useLogout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      try {
        await authApi.logout();
      } finally {
        useAuthStore.getState().clearSession();
      }
    },
    onSettled: () => qc.clear(),
  });
}

export const useProfile = () =>
  useQuery({
    queryKey: ["auth", "profile"],
    queryFn: () => authApi.profile().then((r) => r.data),
    enabled: !!useAuthStore.getState().accessToken,
  });

export const useSessions = () =>
  useQuery({
    queryKey: ["auth", "sessions"],
    queryFn: () => authApi.sessions().then((r) => r.data),
  });

export function useLogoutSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => authApi.logoutSession(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["auth", "sessions"] }),
  });
}
