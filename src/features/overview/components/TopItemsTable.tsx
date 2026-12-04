import type { AdminDashboard } from "@/types/dashboard.types";
import { useSort } from "../useSort";
import SortTh from "../SortTh";
import { useItemImages } from "../useItemImages";
import ItemThumb from "../ItemThumb";

type Row = AdminDashboard["topItems"][number];

export default function TopItemsTable({
  items,
}: {
  items: AdminDashboard["topItems"];
}) {
  const images = useItemImages();
  const ranked = [...items].sort((a, b) => b.quantity - a.quantity);
  const { sorted, state, toggle } = useSort<Row>(ranked, {
    id: (r) => r.itemId,
    name: (r) => r.name,
    quantity: (r) => r.quantity,
  });
  const th = { state, onToggle: toggle };

  return (
    <section className="overview-top-items">
      <div className="fig-section-head">
        <h2 className="overview-heading">أكثر القطع طلبا</h2>
      </div>

      <div className="overflow-x-auto">
        <table className="fig-table fig-pill-table">
          <thead>
            <tr>
              <SortTh label="رقم" sortKey="id" {...th} />
              <SortTh label="القطعة" sortKey="name" {...th} />
              <SortTh label="عدد الحجوزات" sortKey="quantity" {...th} />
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
                <td>{item.quantity}</td>
              </tr>
            ))}
            {sorted.length === 0 && (
              <tr className="fig-empty">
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
