import { Eye } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router";

import { Button, DataTable, EmptyState, Field, FilterBar, IconButton, Input, PageHeader, Pagination, Select, Spinner } from "@/components/ui";
import type { Column } from "@/components/ui";
import { useBookings } from "@/hooks/useBookings";
import type { BookingListItem, BookingStatus } from "@/types/bookings.types";
import { formatDate, formatDollar, toNumber } from "@/utils/format";
import BookingStatusBadge from "../components/BookingStatusBadge";
import { BOOKING_STATUS_OPTIONS, FULFILLMENT_LABELS } from "../bookingStatus";

const PAGE_SIZE = 10;

export default function BookingsPage() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Number(params.get("page")) || 1);
  const status = (params.get("status") ?? "") as "" | BookingStatus;
  const from = params.get("from") ?? "";
  const to = params.get("to") ?? "";

  function update(patch: Record<string, string | null>) {
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
        return next;
      },
      { replace: true },
    );
  }

  const { data, isLoading, isError, refetch } = useBookings({
    page,
    limit: PAGE_SIZE,
    sortOrder: "desc",
    status: status || undefined,
    from: from || undefined,
    to: to || undefined,
  });

  const columns: Column<BookingListItem>[] = [
    { key: "id", header: "رقم", cell: (r) => r.id, sortValue: (r) => r.id, className: "w-16" },
    { key: "customer", header: "العميل", cell: (r) => r.customer.name, sortValue: (r) => r.customer.name },
    { key: "event", header: "نوع المناسبة", cell: (r) => r.eventType.name },
    { key: "start", header: "من", cell: (r) => formatDate(r.startDate), sortValue: (r) => r.startDate },
    { key: "end", header: "إلى", cell: (r) => formatDate(r.endDate), sortValue: (r) => r.endDate },
    { key: "fulfillment", header: "الاستلام", cell: (r) => FULFILLMENT_LABELS[r.fulfillment] ?? r.fulfillment },
    { key: "total", header: "الإجمالي", cell: (r) => formatDollar(r.total), sortValue: (r) => toNumber(r.total) },
    { key: "status", header: "الحالة", cell: (r) => <BookingStatusBadge status={r.status} />, sortValue: (r) => r.status },
    {
      key: "actions",
      header: "الاجراءات",
      cell: (r) => (
        <IconButton label="عرض التفاصيل" onClick={() => void navigate(`/bookings/${r.id}`)}>
          <Eye className="size-5" aria-hidden="true" />
        </IconButton>
      ),
    },
  ];

  const meta = data?.meta;
  const filtered = !!(status || from || to);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="ادارة الحجوزات" />

      <FilterBar
        className="!p-3"
        gridClassName="sm:max-w-3xl sm:grid-cols-3 sm:gap-3"
        action={
          filtered ? (
            <Button variant="secondary" onClick={() => update({ status: null, from: null, to: null, page: null })}>
              مسح الفلاتر
            </Button>
          ) : undefined
        }
      >
        <Field label="الحالات" htmlFor="booking-status">
          <Select
            id="booking-status"
            value={status}
            onChange={(e) => update({ status: e.target.value || null, page: null })}
            options={BOOKING_STATUS_OPTIONS}
            className="!h-[clamp(2.25rem,5.4vh,2.75rem)] !text-sm"
          />
        </Field>
        <Field label="من تاريخ" htmlFor="booking-from">
          <Input className="!h-[clamp(2.25rem,5.4vh,2.75rem)] !text-sm" id="booking-from" type="date" value={from} max={to || undefined} onChange={(e) => update({ from: e.target.value || null, page: null })} />
        </Field>
        <Field label="إلى تاريخ" htmlFor="booking-to">
          <Input className="!h-[clamp(2.25rem,5.4vh,2.75rem)] !text-sm" id="booking-to" type="date" value={to} min={from || undefined} onChange={(e) => update({ to: e.target.value || null, page: null })} />
        </Field>
      </FilterBar>

      {isLoading ? (
        <Spinner />
      ) : isError ? (
        <EmptyState tone="error" title="تعذر تحميل الحجوزات" action={<Button onClick={() => void refetch()}>إعادة المحاولة</Button>} />
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={data?.data ?? []}
            rowKey={(r) => r.id}
            empty={<EmptyState title="لا توجد حجوزات" description="غيّر الفلاتر أو انتظر طلبات جديدة." />}
          />
          <Pagination page={meta?.page ?? page} totalPages={meta?.totalPages ?? 1} onChange={(p) => update({ page: p > 1 ? String(p) : null })} />
        </>
      )}
    </div>
  );
}
