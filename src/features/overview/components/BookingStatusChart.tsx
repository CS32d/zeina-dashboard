import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
} from "recharts";
import { bookingStatuses } from "../overview.utils";

export default function BookingStatusChart({
  values,
}: {
  values: Record<string, number>;
}) {
  const keys = [...new Set([
    ...Object.keys(bookingStatuses),
    ...Object.keys(values),
  ])];

  const rows = keys.map((key) => ({
    key,
    name: bookingStatuses[key]?.label ?? key,
    color: bookingStatuses[key]?.color ?? "#b8a498",
    value: values[key] ?? 0,
  }));

  const total = rows.reduce((sum, row) => sum + row.value, 0);
  const active = rows.filter((row) => row.value > 0);

  return (
    <section className="overview-panel">
      <h2 className="overview-heading text-center">الحجوزات</h2>

      {total > 0 ? (
        <div className="overview-donut" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={active}
                dataKey="value"
                nameKey="name"
                innerRadius="56%"
                outerRadius="90%"
                isAnimationActive={false}
              >
                {active.map((row) => (
                  <Cell key={row.key} fill={row.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <span className="overview-donut-total">{total}</span>
        </div>
      ) : (
        <div className="overview-donut-empty">
          لا توجد حجوزات في هذه الفترة
        </div>
      )}

      <div className="overview-legend">
        {rows.map((row) => (
          <div key={row.key}>
            <span
              className="overview-dot"
              style={{ backgroundColor: row.color }}
            />
            <span>{row.name}</span>
            <strong>{row.value}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}
