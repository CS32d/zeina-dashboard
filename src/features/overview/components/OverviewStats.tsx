import { Layers, CalendarDays, Users, HandCoins } from "lucide-react";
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
        label="اجمالي الايرادات"
        value={data.revenue.total}
        icon={HandCoins}
        revenue
      />
      <StatCard
        label="اجمالي الحجوزات"
        value={total}
        icon={CalendarDays}
      />
      <StatCard
        label="المستخدمون الجدد"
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
