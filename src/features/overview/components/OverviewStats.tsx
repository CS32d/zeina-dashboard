import { Wallet, CalendarDays, Users, Layers } from "lucide-react";
import type { AdminDashboard } from "@/types/dashboard.types";
import StatCard from "./StatCard";

export default function OverviewStats({
  data,
}: {
  data: AdminDashboard;
}) {
  const total = Object.values(data.bookingsByStatus)
    .reduce((sum, value) => sum + value, 0);

  return (
    <div className="overview-stats">
      <StatCard
        label="إجمالي الإيرادات"
        value={data.revenue.total}
        icon={Wallet}
        revenue
      />
      <StatCard
        label="إجمالي الحجوزات"
        value={total}
        icon={CalendarDays}
      />
      <StatCard
        label="العملاء الجدد"
        value={data.newCustomers}
        icon={Users}
      />
      <StatCard
        label="الحجوزات المكتملة"
        value={data.bookingsByStatus.COMPLETED ?? 0}
        icon={Layers}
      />
    </div>
  );
}
