import type { EmployeeDashboard } from "@/types/dashboard.types";
import { useSort } from "../useSort";
import SortTh from "../SortTh";
import { useItemImages } from "../useItemImages";
import ItemThumb from "../ItemThumb";

type Row = EmployeeDashboard["lowStock"]["items"][number];

export default function LowStockTable({
  stock,
}: {
  stock: EmployeeDashboard["lowStock"];
}) {
  const images = useItemImages();
  const { sorted, state, toggle } = useSort<Row>(stock.items, {
    id: (r) => r.itemId,
    name: (r) => r.name,
    available: (r) => r.available,
    usable: (r) => r.usable,
  });
  const th = { state, onToggle: toggle };

  return (
    <section className="min-w-0">
      <div className="fig-section-head">
        <h2 className="overview-heading">
          قطع الديكور المنخفضة المخزون
        </h2>

        <span className="employee-stock-threshold">
          حد التنبيه {stock.threshold} قطعة
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="fig-table fig-pill-table">
          <thead>
            <tr>
              <SortTh label="رقم" sortKey="id" {...th} />
              <SortTh label="القطعة" sortKey="name" {...th} />
              <SortTh label="المتاح" sortKey="available" {...th} />
              <SortTh
                label="القابل للاستخدام"
                sortKey="usable"
                {...th}
              />
            </tr>
          </thead>

          <tbody>
            {sorted.map((item) => (
              <tr key={item.itemId}>
                <td>{item.itemId}</td>
                <td>
                  <span className="fig-item-cell">
                    <ItemThumb src={images.get(item.itemId)} />
                    {item.name}
                  </span>
                </td>
                <td>{item.available}</td>
                <td>{item.usable}</td>
              </tr>
            ))}

            {sorted.length === 0 && (
              <tr className="fig-empty">
                <td colSpan={4}>
                  لا توجد قطع منخفضة المخزون حالياً
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
