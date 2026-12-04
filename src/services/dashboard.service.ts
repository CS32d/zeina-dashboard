import { api } from "@/services/api";
import {
  adminDashboardSchema,
  type DashboardRange,
} from "@/types/dashboard.types";

export const dashboardApi = {
  async admin(range: DashboardRange, signal?: AbortSignal) {
    const response = await api.get<unknown>(
      "/dashboard/admin",
      { params: range, signal }
    );

    return adminDashboardSchema.parse(response.data).data;
  },
};
