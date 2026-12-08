import { CalendarDays, Truck, RotateCw } from "lucide-react";
import type { EmployeeDashboard } from "@/types/dashboard.types";
import StatCard from "./StatCard";

export default function EmployeeStats({
  data,
}: {
  data: EmployeeDashboard;
}) {
  return (
    <div className="employee-stats">

      <StatCard
        label="حجوزات قيد الانتظار"
        value={data.pendingBookings}
        icon={CalendarDays}
        labelSize="sm"
      />
      <StatCard
        label="توصيلات اليوم"
        value={data.deliveriesToday}
        icon={Truck}
        labelSize="sm"
      />
      <StatCard
        label="الارجاعات"
        value={data.returnsToday}
        icon={RotateCw}
      />
      <StatCard
        label="مرتجعات متاخرة"
        value={data.lateReturns}
        icon={RotateCw}
      />
    </div>
  );
}
