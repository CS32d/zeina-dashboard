import { useState } from "react";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { useNavigate } from "react-router";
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
} from "@/components/ui";
import type { Column } from "@/components/ui";
import ImageThumb from "@/components/common/ImageThumb";
import SearchField from "@/components/common/SearchField";
import StatusFilterSelect from "@/components/common/StatusFilterSelect";
import { useItems, useUpdateItem } from "@/hooks/useItems";
import { useListFilters } from "@/hooks/useListFilters";
import type { Item } from "@/types/items.types";
import { formatDollar, toNumber } from "@/utils/format";
import { getErrorMessage } from "@/utils/getErrorMessage";
import ItemFormModal from "../components/ItemFormModal";
import sadBalloon from "@/assets/dashboard/sad-balloon.webp";

const PAGE_SIZE = 9;

export default function ItemsPage() {
  const navigate = useNavigate();
  const filters = useListFilters();
  const { data, isLoading, isError, refetch } = useItems({
    page: filters.page,
    limit: PAGE_SIZE,
    search: filters.search || undefined,
    isActive: filters.isActive,
  });
  const update = useUpdateItem();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Item | null>(null);
  const [deleting, setDeleting] = useState<Item | null>(null);

  // The API has no DELETE for parts, so "delete" deactivates the part.
  async function confirmDelete() {
    if (!deleting) return;
    try {
      await update.mutateAsync({ id: deleting.id, data: { isActive: false } });
      toast.success("تم تعطيل القطعة");
      setDeleting(null);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  const columns: Column<Item>[] = [
    { key: "id", header: "رقم", cell: (r) => r.id, sortValue: (r) => r.id, className: "w-16" },
    { key: "image", header: "الصورة", cell: (r) => <ImageThumb src={r.imageUrl} alt={r.name} /> },
    { key: "name", header: "اسم القطعة", cell: (r) => r.name, sortValue: (r) => r.name },
    {
      key: "dailyPrice",
      header: "سعر التأجير اليومي",
      cell: (r) => formatDollar(r.dailyPrice),
      sortValue: (r) => toNumber(r.dailyPrice),
    },
    {
      key: "fee",
      header: "رسوم التوصيل والتركيب",
      cell: (r) => formatDollar(r.deliveryInstallFee),
      sortValue: (r) => toNumber(r.deliveryInstallFee),
    },
    {
      key: "qty",
      header: "الكمية",
      cell: (r) => r.totalQuantity ?? "-",
      sortValue: (r) => r.totalQuantity ?? 0,
    },
    {
      key: "replacement",
      header: "قيمة الاستبدال",
      cell: (r) => toNumber(r.replacementValue),
      sortValue: (r) => toNumber(r.replacementValue),
    },
    {
      key: "status",
      header: "الحالة",
      cell: (r) => <StatusBadge active={r.isActive !== false} />,
      sortValue: (r) => Number(r.isActive !== false),
    },
    {
      key: "description",
      header: "وصف",
      cell: (r) => <span className="line-clamp-2 max-w-40">{r.description || "-"}</span>,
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
          <IconButton label="عرض التفاصيل" onClick={() => void navigate(`/items/${r.id}`)}>
            <Eye className="size-5" aria-hidden="true" />
          </IconButton>
        </span>
      ),
    },
  ];

  const meta = data?.meta;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="ادارة قطع الديكور" />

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
          label="اسم القطعة"
          placeholder="ابحث باسم القطعة"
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
          title="تعذر تحميل القطع"
          action={<Button onClick={() => void refetch()}>إعادة المحاولة</Button>}
        />
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={data?.data ?? []}
            rowKey={(r) => r.id}
            empty={<EmptyState title="لا توجد قطع" description="أضف قطعة جديدة أو غيّر الفلاتر." />}
          />
          <Pagination page={meta?.page ?? filters.page} totalPages={meta?.totalPages ?? 1} onChange={filters.setPage} />
        </>
      )}

      {formOpen && (
        <ItemFormModal
          open
          item={editing}
          onClose={() => {
            setFormOpen(false);
            setEditing(null);
          }}
        />
      )}

      <ConfirmDialog
        open={!!deleting}
        title="هل تريد تعطيل القطعة؟"
        confirmLabel="تعطيل"
        image={sadBalloon}
        loading={update.isPending}
        onConfirm={() => void confirmDelete()}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
