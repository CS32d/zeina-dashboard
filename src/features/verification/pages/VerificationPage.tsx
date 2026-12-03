import { useState } from "react";
import { ImageIcon } from "lucide-react";
import { toast } from "sonner";

import { Button, DataTable, EmptyState, IconButton, PageHeader, Pagination, SegmentedTabs, Spinner } from "@/components/ui";
import type { Column } from "@/components/ui";
import { useVerifications } from "@/hooks/useVerifications";
import type { VerificationRecord } from "@/hooks/useVerifications";
import { useAuthStore } from "@/stores/auth.store";
import { formatDate } from "@/utils/format";
import { paginate } from "@/utils/paginate";
import RejectRequestModal from "../components/RejectRequestModal";
import ReviewRequestModal from "../components/ReviewRequestModal";
import VerificationStatusBadge from "../components/VerificationStatusBadge";
import { TAB_OPTIONS } from "../verificationStatus";
import type { VerificationTab } from "../verificationStatus";

const PAGE_SIZE = 9;
const isMock = import.meta.env.DEV && import.meta.env.MODE === "mock";

function VerificationContent({ sessionVersion }: { sessionVersion: number }) {
  const [tab, setTab] = useState<VerificationTab>("ALL");
  const [page, setPage] = useState(1);
  const [reviewing, setReviewing] = useState<VerificationRecord | null>(null);
  const [rejecting, setRejecting] = useState<VerificationRecord | null>(null);

  const query = useVerifications(tab, sessionVersion);
  const paged = paginate(query.data ?? [], page, PAGE_SIZE);

  function onReviewed(message: string) {
    toast.success(message);
    setReviewing(null);
    setRejecting(null);
  }

  const columns: Column<VerificationRecord>[] = [
    { key: "id", header: "رقم", cell: (r) => r.id, sortValue: (r) => r.id, className: "w-20" },
    { key: "user", header: "المستخدم", cell: (r) => r.user.name, sortValue: (r) => r.user.name },
    {
      key: "createdAt",
      header: "التاريخ",
      cell: (r) => formatDate(r.createdAt),
      sortValue: (r) => r.createdAt ?? "",
    },
    {
      key: "status",
      header: "الحالة",
      cell: (r) => <VerificationStatusBadge status={r.status} />,
      sortValue: (r) => r.status,
    },
    {
      key: "document",
      header: "الوثيقة",
      cell: (r) => (
        <IconButton
          label={`عرض وثيقة الطلب ${r.id}`}
          onClick={() => setReviewing(r)}
          className="size-10 rounded-lg border border-brand text-brand shadow-card"
        >
          <ImageIcon className="size-5" aria-hidden="true" />
        </IconButton>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="طلبات توثيق الهوية" />

      {isMock && (
        <p className="rounded-xl border border-gold/40 bg-white px-4 py-2 text-sm text-muted">
          الوضع التجريبي: بيانات وهمية للاختبار فقط.
        </p>
      )}

      <SegmentedTabs
        label="حالة الطلب"
        options={TAB_OPTIONS}
        value={tab}
        onChange={(value) => {
          setTab(value);
          setPage(1);
        }}
      />

      {query.isPending ? (
        <Spinner />
      ) : query.isError ? (
        <EmptyState
          tone="error"
          title="تعذر تحميل الطلبات"
          description="تحقق من الجلسة أو حاول مرة أخرى."
          action={<Button onClick={() => void query.refetch()}>إعادة المحاولة</Button>}
        />
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={paged.rows}
            rowKey={(r) => r.id}
            empty={<EmptyState title="لا توجد طلبات بهذه الحالة" />}
          />
          <Pagination page={paged.page} totalPages={paged.totalPages} onChange={setPage} />
        </>
      )}

      <p className="text-center text-xs text-muted">
        وثائق الهوية بيانات خاصة. يمنع مشاركتها أو استخدامها خارج عملية التوثيق.
      </p>

      {reviewing && !rejecting && (
        <ReviewRequestModal
          record={reviewing}
          sessionVersion={sessionVersion}
          onClose={() => setReviewing(null)}
          onReject={() => setRejecting(reviewing)}
          onReviewed={onReviewed}
        />
      )}
      {rejecting && (
        <RejectRequestModal
          record={rejecting}
          sessionVersion={sessionVersion}
          onClose={() => setRejecting(null)}
          onReviewed={onReviewed}
        />
      )}
    </div>
  );
}

export default function VerificationPage() {
  const sessionVersion = useAuthStore((state) => state.sessionVersion);
  return <VerificationContent key={sessionVersion} sessionVersion={sessionVersion} />;
}
