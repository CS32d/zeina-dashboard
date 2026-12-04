import type { EmployeeDashboard } from "@/types/dashboard.types";

export default function DailyOperations({
  data,
}: {
  data: EmployeeDashboard;
}) {
  const rows = [
    { label: "حجوزات قيد الانتظار", value: data.pendingBookings },
    { label: "توصيلات اليوم", value: data.deliveriesToday },
    { label: "إرجاعات اليوم", value: data.returnsToday },
    { label: "مرتجعات متأخرة", value: data.lateReturns },
  ];

  return (
    <section className="overview-panel">
      <h2 className="overview-heading text-center">
        عمليات اليوم
      </h2>

      <dl className="employee-operations">
        <div>
          <dt>التاريخ</dt>
          <dd dir="ltr">{data.date}</dd>
        </div>

        {rows.map((row) => (
          <div key={row.label}>
            <dt>{row.label}</dt>
            <dd>{row.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
