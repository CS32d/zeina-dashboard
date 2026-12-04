import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
} from "recharts";
import { bookingStatuses } from "../overview.utils";

/** الحالات الأربع الظاهرة في التصميم، وتضاف بقية الحالات عند وجود قيمة. */
const DESIGN_KEYS = ["ACCEPTED", "PENDING", "CANCELLED", "REJECTED"];

export default function BookingStatusChart({
  values,
}: {
  values: Record<string, number>;
}) {
  const keys = [...new Set([
    ...DESIGN_KEYS,
    ...Object.keys(bookingStatuses),
    ...Object.keys(values),
  ])];

  const rows = keys
    .map((key) => ({
      key,
      name: bookingStatuses[key]?.label ?? key,
      color: bookingStatuses[key]?.color ?? "#b8a498",
      value: values[key] ?? 0,
    }))
    .filter((row) => DESIGN_KEYS.includes(row.key) || row.value > 0);

  const total = rows.reduce((sum, row) => sum + row.value, 0);
  const active = rows.filter((row) => row.value > 0);

  return (
    <section className="fig-card">
      <h2 className="fig-card-title">الحجوزات</h2>

      {total > 0 ? (
        <div className="overview-donut" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={active}
                dataKey="value"
                nameKey="name"
                innerRadius="52%"
                outerRadius="92%"
                stroke="none"
                isAnimationActive={false}
                labelLine={false}
                label={({ value, cx, cy, midAngle, innerRadius, outerRadius }) => {
                  const pct = Math.round((value / total) * 100);
                  if (pct < 5) return null;
                  const r = (Number(innerRadius) + Number(outerRadius)) / 2;
                  const a = (-Number(midAngle) * Math.PI) / 180;
                  return (
                    <text
                      x={Number(cx) + r * Math.cos(a)}
                      y={Number(cy) + r * Math.sin(a)}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize={15}
                      fill="#292d30"
                    >
                      {pct}%
                    </text>
                  );
                }}
              >
                {active.map((row) => (
                  <Cell key={row.key} fill={row.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="overview-donut-empty">
          لا توجد حجوزات في هذه الفترة
        </div>
      )}

      <div className="overview-legend">
        {rows.map((row) => (
          <div key={row.key} title={`${row.name}: ${row.value}`}>
            <span
              className="overview-dot"
              style={{ backgroundColor: row.color }}
            />
            <span>{row.name}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
