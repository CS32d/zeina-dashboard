import { useEmployeeDashboard } from "@/hooks/useDashboard";
import EmployeeStats from "./EmployeeStats";
import DailyOperations from "./DailyOperations";
import RecentVerifications from "./RecentVerifications";
import LowStockTable from "./LowStockTable";
import "../styles/overview.css";
import "../styles/employee-overview.css";

export default function EmployeeOverview() {
  const query = useEmployeeDashboard();

  return (
    <div className="admin-overview employee-overview" dir="rtl">
      <h1 className="font-display text-4xl font-bold">
        الرئيسية
      </h1>

      {query.isPending ? (
        <div className="overview-panel text-center" role="status">
          جاري تحميل إحصائيات اليوم...
        </div>
      ) : query.isError ? (
        <div className="overview-panel text-center" role="alert">
          <p className="text-danger">
            تعذر تحميل إحصائيات الموظف
          </p>
          <button
            type="button"
            className="overview-button mt-3"
            onClick={() => void query.refetch()}
          >
            إعادة المحاولة
          </button>
        </div>
      ) : (
        <>
          <EmployeeStats data={query.data} />

          <div className="overview-grid employee-middle">
            <RecentVerifications />
            <DailyOperations data={query.data} />
          </div>

          <LowStockTable stock={query.data.lowStock} />
        </>
      )}
    </div>
  );
}
