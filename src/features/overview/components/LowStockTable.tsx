import { Link } from "react-router";
import type { EmployeeDashboard } from "@/types/dashboard.types";

export default function LowStockTable({
  stock,
}: {
  stock: EmployeeDashboard["lowStock"];
}) {
  return (
    <section className="min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="overview-heading">
          قطع الديكور منخفضة المخزون
        </h2>

        <span className="employee-stock-threshold">
          حد التنبيه: {stock.threshold}
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="overview-table employee-stock-table">
          <thead>
            <tr>
              <th>رقم</th>
              <th>القطعة</th>
              <th>المتاح</th>
              <th>القابل للاستخدام</th>
            </tr>
          </thead>

          <tbody>
            {stock.items.map((item) => (
              <tr key={item.itemId}>
                <td>{item.itemId}</td>
                <td className="font-bold">{item.name}</td>
                <td className="font-bold text-danger">
                  {item.available}
                </td>
                <td>{item.usable}</td>
              </tr>
            ))}

            {stock.items.length === 0 && (
              <tr>
                <td colSpan={4}>
                  لا توجد قطع منخفضة المخزون حالياً
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Link
        to="/items"
        className="mt-3 inline-block text-sm font-bold text-brand hover:underline"
      >
        إدارة قطع الديكور
      </Link>
    </section>
  );
}
