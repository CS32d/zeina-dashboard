import { useMemo, useState } from "react";
import { CalendarCheck, CalendarX, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

import {
  Button,
  ConfirmDialog,
  DataTable,
  EmptyState,
  FilterBar,
  IconButton,
  PageHeader,
  Pagination,
  Spinner,
  StatusBadge,
  SuccessDialog,
} from "@/components/ui";
import type { Column } from "@/components/ui";
import SearchField from "@/components/common/SearchField";
import StatusFilterSelect from "@/components/common/StatusFilterSelect";
import { useEventTypes, useUpdateEventType } from "@/hooks/useEventTypes";
import { useListFilters } from "@/hooks/useListFilters";
import type { EventType } from "@/types/event-types.types";
import { formatDate } from "@/utils/format";
import { getErrorMessage } from "@/utils/getErrorMessage";
import { paginate } from "@/utils/paginate";
import EventTypeFormModal from "../components/EventTypeFormModal";
import sadBalloon from "@/assets/dashboard/sad-balloon.webp";
import partyPopper from "@/assets/dashboard/party-popper.webp";

const PAGE_SIZE = 9;

export default function EventTypesPage() {
  const filters = useListFilters();
  const { data, isLoading, isError, refetch } = useEventTypes({ isActive: filters.isActive });
  const update = useUpdateEventType();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<EventType | null>(null);
  const [deleting, setDeleting] = useState<EventType | null>(null);
  const [activated, setActivated] = useState(false);

  // The API does not search or page occasions, so both happen here.
  const filtered = useMemo(() => {
    const term = filters.search.toLowerCase();
    return (data?.data ?? []).filter((row) => !term || row.name.toLowerCase().includes(term));
  }, [data, filters.search]);
  const paged = paginate(filtered, filters.page, PAGE_SIZE);

  async function toggle(row: EventType) {
    try {
      await update.mutateAsync({ id: row.id, data: { isActive: !row.isActive } });
      if (row.isActive) toast.success("تم تعطيل المناسبة");
      else setActivated(true);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  // No DELETE endpoint exists for occasions, so "deactivate" switches the occasion off.
  async function confirmDelete() {
    if (!deleting) return;
    try {
      await update.mutateAsync({ id: deleting.id, data: { isActive: false } });
      toast.success("تم تعطيل المناسبة");
      setDeleting(null);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  const columns: Column<EventType>[] = [
    { key: "id", header: "رقم", cell: (r) => r.id, sortValue: (r) => r.id, className: "w-20" },
    { key: "name", header: "اسم المناسبة", cell: (r) => r.name, sortValue: (r) => r.name },
    {
      key: "status",
      header: "الحالة",
      cell: (r) => <StatusBadge active={r.isActive} />,
      sortValue: (r) => Number(r.isActive),
    },
    {
      key: "createdAt",
      header: "تاريخ إنشاء الحساب",
      cell: (r) => formatDate(typeof r.createdAt === "string" ? r.createdAt : null),
    },
    {
      key: "actions",
      header: "الاجراءات",
      cell: (r) => (
        <span className="inline-flex items-center gap-1">
          <IconButton label="تعطيل" onClick={() => setDeleting(r)}>
            <Trash2 className="size-5" aria-hidden="true" />
          </IconButton>
          <IconButton
            label="تعديل"
            onClick={() => {
              setEditing(r);
              setFormOpen(true);
            }}
          >
            <Pencil className="size-5" aria-hidden="true" />
          </IconButton>
          <IconButton
            label={r.isActive ? "تعطيل المناسبة" : "تفعيل المناسبة"}
            disabled={update.isPending}
            onClick={() => void toggle(r)}
          >
            {r.isActive ? (
              <CalendarX className="size-5" aria-hidden="true" />
            ) : (
              <CalendarCheck className="size-5" aria-hidden="true" />
            )}
          </IconButton>
        </span>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="ادارة المناسبات" />

      <FilterBar
        action={
          <Button
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
            className="min-w-36"
          >
            إضافة
          </Button>
        }
      >
        <SearchField
          label="اسم المناسبة"
          placeholder="اسم المناسبة"
          value={filters.searchInput}
          onChange={filters.setSearchInput}
        />
        <StatusFilterSelect value={filters.status} onChange={filters.setStatus} />
      </FilterBar>

      {isLoading ? (
        <Spinner />
      ) : isError ? (
        <EmptyState
          tone="error"
          title="تعذر تحميل المناسبات"
          action={<Button onClick={() => void refetch()}>إعادة المحاولة</Button>}
        />
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={paged.rows}
            rowKey={(r) => r.id}
            empty={<EmptyState title="لا توجد مناسبات" description="أضف مناسبة جديدة أو غيّر الفلاتر." />}
          />
          <Pagination page={paged.page} totalPages={paged.totalPages} onChange={filters.setPage} />
        </>
      )}

      {formOpen && (
        <EventTypeFormModal
          open
          eventType={editing}
          onClose={() => {
            setFormOpen(false);
            setEditing(null);
          }}
        />
      )}

      <ConfirmDialog
        open={!!deleting}
        title="هل تريد تعطيل المناسبة؟"
        confirmLabel="تعطيل"
        image={sadBalloon}
        loading={update.isPending}
        onConfirm={() => void confirmDelete()}
        onClose={() => setDeleting(null)}
      />

      <SuccessDialog open={activated} title="تم تفعيل المناسبة" image={partyPopper} onClose={() => setActivated(false)} />
    </div>
  );
}
