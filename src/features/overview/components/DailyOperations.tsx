import type { EmployeeDashboard } from "@/types/dashboard.types";

/** 2026-12-04 إلى 04\12\2026 كما في التصميم */
function formatDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  return match ? `${match[3]}\\${match[2]}\\${match[1]}` : value;
}

export default function DailyOperations({
  data,
}: {
  data: EmployeeDashboard;
}) {
  const rows = [
    { label: "حجوزات قيد الانتظار", value: data.pendingBookings },
    { label: "توصيلات اليوم", value: data.deliveriesToday },
    { label: "ارجاعات اليوم", value: data.returnsToday },
    { label: "مرتجعات متاخرة", value: data.lateReturns },
  ];

  return (
    <section className="fig-card employee-operations-card">
      <h2 className="fig-card-title">عمليات اليوم</h2>

      <dl className="employee-operations">
        <div>
          <dt>تاريخ</dt>
          <dd dir="ltr">{formatDate(data.date)}</dd>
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
