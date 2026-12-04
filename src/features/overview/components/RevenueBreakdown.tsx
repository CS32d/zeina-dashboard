import type { AdminDashboard } from "@/types/dashboard.types";
import { getRevenueRows } from "../overview.utils";

export default function RevenueBreakdown({
  revenue,
}: {
  revenue: AdminDashboard["revenue"];
}) {
  return (
    <section className="overview-panel">
      <h2 className="overview-heading text-center">إجمالي الإيرادات</h2>
      <div className="overview-total" dir="ltr">
        {revenue.total}
      </div>
      <div className="overview-breakdown">
        {getRevenueRows(revenue.byType).map((row) => (
          <div key={row.key}>
            <span
              className="overview-dot"
              style={{ backgroundColor: row.color }}
            />
            <span>{row.label}</span>
            <strong dir="ltr">{row.amount}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}
