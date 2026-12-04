import { Link } from "react-router";
import type { AdminDashboard } from "@/types/dashboard.types";

export default function TopItemsTable({
  items,
}: {
  items: AdminDashboard["topItems"];
}) {
  const sorted = [...items].sort(
    (a, b) => b.quantity - a.quantity
  );

  return (
    <section className="overview-top-items">
      <h2 className="overview-heading">أكثر القطع طلباً</h2>

      <div className="overflow-x-auto">
        <table className="overview-table">
          <thead>
            <tr>
              <th>رقم</th>
              <th>القطعة</th>
              <th>الكمية المستأجرة</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((item) => (
              <tr key={item.itemId}>
                <td>{item.itemId}</td>
                <td>
                  <Link
                    to="/items"
                    className="hover:text-brand hover:underline"
                  >
                    {item.name}
                  </Link>
                </td>
                <td>{item.quantity}</td>
              </tr>
            ))}
            {sorted.length === 0 && (
              <tr>
                <td colSpan={3}>
                  لا توجد قطع مستأجرة في هذه الفترة
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
