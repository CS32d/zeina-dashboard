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
import { useListFilters } from "@/hooks/useListFilters";
import { usePackages, useUpdatePackage } from "@/hooks/usePackages";
import type { Package } from "@/types/packages.types";
import { formatDollar, toNumber } from "@/utils/format";
import { getErrorMessage } from "@/utils/getErrorMessage";
import PackageFormModal from "../components/PackageFormModal";
import sadBalloon from "@/assets/dashboard/sad-balloon.webp";

const PAGE_SIZE = 9;

export default function PackagesPage() {
  const navigate = useNavigate();
  const filters = useListFilters();
  const { data, isLoading, isError, refetch } = usePackages({
    page: filters.page,
    limit: PAGE_SIZE,
    search: filters.search || undefined,
    isActive: filters.isActive,
  });
  const update = useUpdatePackage();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Package | null>(null);
  const [deleting, setDeleting] = useState<Package | null>(null);

  // The API has no DELETE for packages, so "delete" deactivates the package.
  async function confirmDelete() {
    if (!deleting) return;
    try {
      await update.mutateAsync({ id: deleting.id, data: { isActive: false } });
      toast.success("تم تعطيل الباقة");
      setDeleting(null);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  const columns: Column<Package>[] = [
    { key: "id", header: "رقم", cell: (r) => r.id, sortValue: (r) => r.id, className: "w-16" },
    { key: "image", header: "الصورة", cell: (r) => <ImageThumb src={r.imageUrl} alt={r.name} /> },
    { key: "name", header: "اسم الباقة", cell: (r) => r.name, sortValue: (r) => r.name },
    {
      key: "description",
      header: "الوصف",
      cell: (r) => <span className="line-clamp-2 max-w-48">{r.description || "-"}</span>,
    },
    {
      key: "dailyPrice",
      header: "سعر التأجير اليومي",
      cell: (r) => formatDollar(r.dailyPrice),
      sortValue: (r) => toNumber(r.dailyPrice),
    },
    {
      key: "install",
      header: "تعليمات التركيب",
      cell: (r) => <span className="line-clamp-2 max-w-48">{r.installationInstructions || "-"}</span>,
    },
    {
      key: "status",
      header: "الحالة",
      cell: (r) => <StatusBadge active={r.isActive !== false} />,
      sortValue: (r) => Number(r.isActive !== false),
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
          <IconButton label="عرض التفاصيل" onClick={() => void navigate(`/packages/${r.id}`)}>
            <Eye className="size-5" aria-hidden="true" />
          </IconButton>
        </span>
      ),
    },
  ];

  const meta = data?.meta;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="ادارة باقات" />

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
          label="اسم الباقة"
          placeholder="ابحث باسم الباقة"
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
          title="تعذر تحميل الباقات"
          action={<Button onClick={() => void refetch()}>إعادة المحاولة</Button>}
        />
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={data?.data ?? []}
            rowKey={(r) => r.id}
            empty={<EmptyState title="لا توجد باقات" description="أضف باقة جديدة أو غيّر الفلاتر." />}
          />
          <Pagination page={meta?.page ?? filters.page} totalPages={meta?.totalPages ?? 1} onChange={filters.setPage} />
        </>
      )}

      {formOpen && (
        <PackageFormModal
          open
          pkg={editing}
          onClose={() => {
            setFormOpen(false);
            setEditing(null);
          }}
        />
      )}

      <ConfirmDialog
        open={!!deleting}
        title="هل تريد تعطيل الباقة؟"
        confirmLabel="تعطيل"
        image={sadBalloon}
        loading={update.isPending}
        onConfirm={() => void confirmDelete()}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
