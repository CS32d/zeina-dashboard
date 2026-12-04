import { Eye } from "lucide-react";
import { useNavigate } from "react-router";

import { Button, DataTable, EmptyState, FilterBar, IconButton, PageHeader, Pagination, Spinner, StatusBadge } from "@/components/ui";
import type { Column } from "@/components/ui";
import ImageThumb from "@/components/common/ImageThumb";
import SearchField from "@/components/common/SearchField";
import StatusFilterSelect from "@/components/common/StatusFilterSelect";
import { useListFilters } from "@/hooks/useListFilters";
import { useItems } from "@/hooks/useItems";
import type { Item } from "@/types/items.types";
import { toNumber } from "@/utils/format";

const PAGE_SIZE = 10;

/** Stock the API gives per item. "Usable" is total minus maintenance minus damaged. */
const usable = (r: Item) => Math.max(0, toNumber(r.totalQuantity) - toNumber(r.maintenanceQuantity) - toNumber(r.damagedQuantity));

export default function InventoryPage() {
  const navigate = useNavigate();
  const filters = useListFilters();
  const { data, isLoading, isError, refetch } = useItems({
    page: filters.page,
    limit: PAGE_SIZE,
    search: filters.search || undefined,
    isActive: filters.isActive,
  });

  const columns: Column<Item>[] = [
    { key: "id", header: "رقم", cell: (r) => r.id, sortValue: (r) => r.id, className: "w-16" },
    { key: "image", header: "الصورة", cell: (r) => <ImageThumb src={r.imageUrl} alt={r.name} /> },
    { key: "name", header: "اسم القطعة", cell: (r) => r.name, sortValue: (r) => r.name },
    { key: "total", header: "الكمية الكلية", cell: (r) => toNumber(r.totalQuantity), sortValue: (r) => toNumber(r.totalQuantity) },
    { key: "maintenance", header: "قيد الصيانة", cell: (r) => toNumber(r.maintenanceQuantity), sortValue: (r) => toNumber(r.maintenanceQuantity) },
    { key: "damaged", header: "تالفة", cell: (r) => toNumber(r.damagedQuantity), sortValue: (r) => toNumber(r.damagedQuantity) },
    {
      key: "usable",
      header: "الصالحة للتأجير",
      cell: (r) => <span className={usable(r) === 0 ? "font-bold text-danger" : "font-bold"}>{usable(r)}</span>,
      sortValue: usable,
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
        <IconButton label="عرض وتعديل القطعة" onClick={() => void navigate(`/items/${r.id}`)}>
          <Eye className="size-5" aria-hidden="true" />
        </IconButton>
      ),
    },
  ];

  const meta = data?.meta;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="المخزون" />

      <FilterBar>
        <SearchField label="اسم القطعة" placeholder="ابحث باسم القطعة" value={filters.searchInput} onChange={filters.setSearchInput} />
        <StatusFilterSelect value={filters.status} onChange={filters.setStatus} />
      </FilterBar>

      {isLoading ? (
        <Spinner />
      ) : isError ? (
        <EmptyState tone="error" title="تعذر تحميل المخزون" action={<Button onClick={() => void refetch()}>إعادة المحاولة</Button>} />
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={data?.data ?? []}
            rowKey={(r) => r.id}
            empty={<EmptyState title="لا توجد قطع" description="غيّر الفلاتر." />}
          />
          <Pagination page={meta?.page ?? filters.page} totalPages={meta?.totalPages ?? 1} onChange={filters.setPage} />
        </>
      )}
    </div>
  );
}
