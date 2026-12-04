import { useMutation, useQueryClient } from "@tanstack/react-query";
import { authApi } from "@/services/auth.service";
import { useAuthStore } from "@/features/auth/store/auth.store";
import { usersApi } from "@/services/users.service";
import type { UpdateMeInput } from "@/schemas/users.schema";
import type { ChangePasswordInput } from "@/schemas/auth.schema";

/** PATCH /users/me, then refresh the user kept in the auth store (navbar name). */
export function useUpdateProfile() {
  return useMutation({
    mutationFn: (d: UpdateMeInput) => usersApi.updateMe(d),
    onSuccess: (res) => {
      const current = useAuthStore.getState().user;
      if (current) useAuthStore.getState().setUser({ ...current, ...res.data });
    },
  });
}

/** PATCH /auth/change-password (swagger: employee only). The server revokes all other sessions. */
export function useChangePassword() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (d: ChangePasswordInput) => authApi.changePassword(d),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["auth", "sessions"] }),
  });
}

export function useLogoutOthers() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => authApi.logoutOthers(),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["auth", "sessions"] }),
  });
}

/** Revokes every device including this one, so the local session is cleared too. */
export function useLogoutAll() {
  return useMutation({
    mutationFn: () => authApi.logoutAll(),
    onSuccess: () => {
      useAuthStore.getState().clearSession();
    },
  });
}
