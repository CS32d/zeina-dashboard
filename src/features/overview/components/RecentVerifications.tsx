import { Link } from "react-router";
import { Eye } from "lucide-react";
import { useVerifications } from "@/hooks/useVerifications";
import { useAuthStore } from "@/features/auth/store/auth.store";

export default function RecentVerifications() {
  const sessionVersion = useAuthStore(
    (state) => state.sessionVersion
  );

  const query = useVerifications("PENDING", sessionVersion);

  const records = [...(query.data ?? [])]
    .sort((a, b) => {
      const left = Date.parse(a.createdAt ?? "") || 0;
      const right = Date.parse(b.createdAt ?? "") || 0;
      return right - left || b.id - a.id;
    })
    .slice(0, 4);

  return (
    <section className="min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="overview-heading">
          أحدث طلبات توثيق الهوية المعلقة
        </h2>

        <Link
          to="/verification"
          className="text-sm font-bold text-brand hover:underline"
        >
          عرض الكل
        </Link>
      </div>

      {query.isPending ? (
        <div className="overview-panel text-center" role="status">
          جاري تحميل الطلبات...
        </div>
      ) : query.isError ? (
        <div className="overview-panel text-center" role="alert">
          <p className="text-danger">
            تعذر تحميل طلبات التوثيق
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
        <div className="overflow-x-auto rounded-card">
          <table className="employee-verification-table">
            <thead>
              <tr>
                <th>رقم</th>
                <th>المستخدم</th>
                <th>تاريخ الطلب</th>
                <th>الحالة</th>
                <th>الإجراء</th>
              </tr>
            </thead>

            <tbody>
              {records.map((record) => (
                <tr key={record.id}>
                  <td>{record.id}</td>
                  <td>{record.user.name}</td>
                  <td dir="ltr">
                    {record.createdAt?.slice(0, 10) ?? "—"}
                  </td>
                  <td>
                    <span className="employee-pending-badge">
                      قيد المراجعة
                    </span>
                  </td>
                  <td>
                    <Link
                      to="/verification"
                      aria-label="فتح قائمة طلبات التوثيق"
                      title="فتح قائمة طلبات التوثيق"
                      className="inline-flex rounded p-2 hover:text-brand"
                    >
                      <Eye className="size-5" aria-hidden="true" />
                    </Link>
                  </td>
                </tr>
              ))}

              {records.length === 0 && (
                <tr>
                  <td colSpan={5}>
                    لا توجد طلبات توثيق قيد المراجعة
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
