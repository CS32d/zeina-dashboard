import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { authApi } from "@/services/auth.service";
import { useAuthStore } from "@/stores/auth.store";

export {
  useLogin,
  useLogout,
} from "@/features/auth/hooks/useAuth";

export function useProfile() {
  const enabled = useAuthStore((s) => s.isAuthenticated);
  const version = useAuthStore((s) => s.sessionVersion);

  return useQuery({
    queryKey: ["auth", "profile", version],
    queryFn: () => authApi.profile().then((r) => r.data),
    enabled,
  });
}

export function useSessions() {
  const enabled = useAuthStore((s) => s.isAuthenticated);
  const version = useAuthStore((s) => s.sessionVersion);

  return useQuery({
    queryKey: ["auth", "sessions", version],
    queryFn: () => authApi.sessions().then((r) => r.data),
    enabled,
  });
}

export function useLogoutSession() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => authApi.logoutSession(id),
    onSuccess: () =>
      qc.invalidateQueries({
        queryKey: ["auth", "sessions"],
      }),
  });
}
