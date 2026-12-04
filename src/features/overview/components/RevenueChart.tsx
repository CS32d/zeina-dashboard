import {
  AreaChart, Area, CartesianGrid, XAxis,
  YAxis, Tooltip, ResponsiveContainer,
} from "recharts";
import { getRevenueRows } from "../overview.utils";

/**
 * الـAPI يرجع الإيراد حسب النوع فقط (لا توجد سلسلة شهرية)،
 * لذلك المحور السيني هو أنواع الرسوم بنفس شكل مخطط التصميم.
 */
export default function RevenueChart({
  values,
}: {
  values: Record<string, string>;
}) {
  const rows = getRevenueRows(values);
  const empty = rows.every((row) => row.value === 0);

  return (
    <section className="fig-card">
      <h2 className="fig-card-title is-start">الايرادات</h2>

      <div className="overview-chart" dir="ltr">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={rows}
            margin={{ top: 16, right: 16, left: 0, bottom: 8 }}
          >
            <defs>
              <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#702d43" stopOpacity={0.75} />
                <stop offset="100%" stopColor="#702d43" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="#e5e5e5" />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 13, fill: "#666" }}
              tickLine={false}
              axisLine={{ stroke: "#d9d9d9" }}
            />
            <YAxis
              tick={{ fontSize: 13, fill: "#666" }}
              tickLine={false}
              axisLine={false}
              domain={empty ? [0, 10] : [0, "auto"]}
              width={48}
            />
            <Tooltip
              formatter={(v) => [`$${v}`, "الإيراد"]}
              contentStyle={{
                background: "#292d30",
                color: "white",
                border: 0,
                borderRadius: 18,
                fontSize: 12,
              }}
              itemStyle={{ color: "white" }}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke="#702d43"
              strokeWidth={3}
              fill="url(#revFill)"
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {empty && (
        <p className="fig-chart-note">
          لا توجد إيرادات في هذه الفترة
        </p>
      )}
    </section>
  );
}
