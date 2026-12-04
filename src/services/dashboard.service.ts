import { api } from "@/services/api";
import {
  adminDashboardSchema,
  employeeDashboardSchema,
  type DashboardRange,
} from "@/types/dashboard.types";

export const dashboardApi = {
  async employee(signal?: AbortSignal) {
    const response = await api.get<unknown>(
      "/dashboard/employee",
      { signal }
    );

    return employeeDashboardSchema.parse(response.data).data;
  },


  async admin(range: DashboardRange, signal?: AbortSignal) {
    const response = await api.get<unknown>(
      "/dashboard/admin",
      { params: range, signal }
    );

    return adminDashboardSchema.parse(response.data).data;
  },
};
