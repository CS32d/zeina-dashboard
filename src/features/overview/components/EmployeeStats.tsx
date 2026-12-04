import {
  ShieldCheck, CalendarDays, Truck,
  RotateCcw, Clock,
} from "lucide-react";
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
        label="طلبات توثيق الهوية"
        value={data.pendingVerifications}
        icon={ShieldCheck}
      />
      <StatCard
        label="حجوزات قيد الانتظار"
        value={data.pendingBookings}
        icon={CalendarDays}
      />
      <StatCard
        label="توصيلات اليوم"
        value={data.deliveriesToday}
        icon={Truck}
      />
      <StatCard
        label="إرجاعات اليوم"
        value={data.returnsToday}
        icon={RotateCcw}
      />
      <StatCard
        label="مرتجعات متأخرة"
        value={data.lateReturns}
        icon={Clock}
      />
    </div>
  );
}
