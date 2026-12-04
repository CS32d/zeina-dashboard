import {
  BarChart, Bar, CartesianGrid, XAxis,
  YAxis, Tooltip, ResponsiveContainer,
} from "recharts";
import { getRevenueRows } from "../overview.utils";

export default function RevenueChart({
  values,
}: {
  values: Record<string, string>;
}) {
  const rows = getRevenueRows(values);

  if (rows.every((row) => row.value === 0)) {
    return (
      <section className="overview-panel">
        <h2 className="overview-heading">
          الإيرادات حسب النوع
        </h2>
        <div className="overview-chart grid place-items-center">
          <div className="text-center text-muted">
            <p className="text-3xl font-bold text-brand">
              0.00
            </p>
            <p className="mt-3 text-sm">
              لا توجد إيرادات في هذه الفترة
            </p>
          </div>
        </div>
      </section>
    );
  }


  return (
    <section className="overview-panel">
      <h2 className="overview-heading">الإيرادات حسب النوع</h2>
      <div className="overview-chart" dir="ltr">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} layout="vertical"
            margin={{ top: 10, right: 20, left: 5, bottom: 10 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e4dddf" />
            <XAxis type="number" tick={{ fontSize: 11 }} />
            <YAxis
              type="category"
              dataKey="label"
              width={100}
              tick={{ fontSize: 11 }}
            />
            <Tooltip />
            <Bar
              dataKey="value"
              name="الإيراد"
              fill="#702d43"
              radius={[0, 6, 6, 0]}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
