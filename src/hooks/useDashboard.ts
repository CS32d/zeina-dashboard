import { useQuery } from "@tanstack/react-query";
import { dashboardApi } from "@/services/dashboard.service";
import { useAuthStore } from "@/features/auth/store/auth.store";
import type { DashboardRange } from "@/types/dashboard.types";

export function useAdminDashboard(range: DashboardRange) {
  const sessionVersion = useAuthStore(
    (state) => state.sessionVersion
  );

  return useQuery({
    queryKey: ["dashboard", "admin", sessionVersion, range],
    queryFn: ({ signal }) => dashboardApi.admin(range, signal),
    retry: false,
    gcTime: 0,
  });
}

export function useEmployeeDashboard() {
  const sessionVersion = useAuthStore(
    (state) => state.sessionVersion
  );

  return useQuery({
    queryKey: ["dashboard", "employee", sessionVersion],
    queryFn: ({ signal }) => dashboardApi.employee(signal),
    retry: false,
    gcTime: 0,
  });
}
