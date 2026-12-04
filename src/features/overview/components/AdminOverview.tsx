import { useState } from "react";
import { useAdminDashboard } from "@/hooks/useDashboard";
import { defaultRange } from "../overview.utils";
import OverviewDateFilter from "./OverviewDateFilter";
import OverviewStats from "./OverviewStats";
import RevenueChart from "./RevenueChart";
import BookingStatusChart from "./BookingStatusChart";
import RevenueBreakdown from "./RevenueBreakdown";
import TopItemsTable from "./TopItemsTable";
import "../styles/overview.css";

export default function AdminOverview() {
  const [range, setRange] = useState(defaultRange);
  const query = useAdminDashboard(range);

  return (
    <div className="admin-overview" dir="rtl">
      <h1 className="font-display text-4xl font-bold">
        الرئيسية
      </h1>

      <OverviewDateFilter initial={range} onApply={setRange} />

      {query.isPending ? (
        <div className="overview-panel text-center" role="status">
          جاري تحميل الإحصائيات...
        </div>
      ) : query.isError ? (
        <div className="overview-panel text-center" role="alert">
          <p className="text-danger">
            تعذر تحميل الإحصائيات، يرجى المحاولة مجدداً.
          </p>
          <button
            type="button"
            className="overview-button mt-4"
            onClick={() => void query.refetch()}
          >
            إعادة المحاولة
          </button>
        </div>
      ) : (
        <>
          <p className="text-xs text-muted">
            الفترة: <bdi>{query.data.range.from}</bdi>
            {" — "}
            <bdi>{query.data.range.to}</bdi>
            {query.isFetching && " | جاري التحديث..."}
          </p>

          <OverviewStats data={query.data} />

          <div className="overview-grid">
            <RevenueChart values={query.data.revenue.byType} />
            <BookingStatusChart
              values={query.data.bookingsByStatus}
            />
          </div>

          <div className="overview-grid">
            <TopItemsTable items={query.data.topItems} />
            <RevenueBreakdown revenue={query.data.revenue} />
          </div>
        </>
      )}
    </div>
  );
}
