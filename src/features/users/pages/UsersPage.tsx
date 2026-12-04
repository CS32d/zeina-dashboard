import { useState } from "react";
import { Eye, Lock, UserCheck, UserX } from "lucide-react";
import { useNavigate } from "react-router";
import { toast } from "sonner";

import {
  Button,
  ConfirmDialog,
  DataTable,
  EmptyState,
  FilterBar,
  IconButton,
  Field,
  PageHeader,
  Pagination,
  Select,
  Spinner,
  StatusBadge,
} from "@/components/ui";
import type { Column } from "@/components/ui";
import SearchField from "@/components/common/SearchField";
import StatusFilterSelect from "@/components/common/StatusFilterSelect";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useListFilters } from "@/hooks/useListFilters";
import { useActivateUser, useDeactivateUser, useUsers } from "@/hooks/useUsers";
import type { User } from "@/types/users.types";
import { formatDate } from "@/utils/format";
import { getErrorMessage } from "@/utils/getErrorMessage";
import EmployeeFormModal from "../components/EmployeeFormModal";
import { ROLE_LABELS } from "../userLabels";
import { USER_SORT_OPTIONS, useUserListSort } from "../useUserListSort";

const PAGE_SIZE = 9;

export default function UsersPage() {
  const navigate = useNavigate();
  const { user: me } = useAuth();
  const filters = useListFilters();
  const listSort = useUserListSort();
  const { data, isLoading, isError, refetch } = useUsers({
    page: filters.page,
    limit: PAGE_SIZE,
    search: filters.search || undefined,
    isActive: filters.isActive,
    role: listSort.role || undefined,
    sortBy: listSort.sortBy,
    sortOrder: listSort.sortOrder,
  });
  const activate = useActivateUser();
  const deactivate = useDeactivateUser();

  const [formOpen, setFormOpen] = useState(false);
  const [deactivating, setDeactivating] = useState<User | null>(null);

  async function doActivate(row: User) {
    try {
      await activate.mutateAsync(row.id);
      toast.success("تم تفعيل الحساب");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  async function confirmDeactivate() {
    if (!deactivating) return;
    try {
      await deactivate.mutateAsync(deactivating.id);
      toast.success("تم تعطيل الحساب");
      setDeactivating(null);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  const columns: Column<User>[] = [
    { key: "id", header: "رقم", cell: (r) => r.id, sortValue: (r) => r.id, className: "w-16" },
    { key: "name", header: "الاسم", cell: (r) => r.name, sortValue: (r) => r.name },
    {
      key: "email",
      header: "البريد الالكتروني",
      cell: (r) => <span className="ltr-text">{r.email}</span>,
      sortValue: (r) => r.email,
    },
    { key: "role", header: "نوع الحساب", cell: (r) => ROLE_LABELS[r.role] ?? r.role, sortValue: (r) => r.role },
    {
      key: "status",
      header: "الحالة",
      cell: (r) => <StatusBadge active={r.isActive} />,
      sortValue: (r) => Number(r.isActive),
    },
    {
      key: "createdAt",
      header: "تاريخ إنشاء الحساب",
      cell: (r) => formatDate(r.createdAt),
      sortValue: (r) => r.createdAt,
    },
    {
      key: "actions",
      header: "الاجراءات",
      cell: (r) => {
        const isSelf = r.id === me?.id;
        return (
          <span className="inline-flex items-center gap-1">
            {r.isActive ? (
              <IconButton
                label={isSelf ? "لا يمكنك تعطيل حسابك" : "تعطيل الحساب"}
                disabled={isSelf}
                onClick={() => setDeactivating(r)}
              >
                <UserX className="size-5" aria-hidden="true" />
              </IconButton>
            ) : (
              <IconButton label="تفعيل الحساب" disabled={activate.isPending} onClick={() => void doActivate(r)}>
                <UserCheck className="size-5" aria-hidden="true" />
              </IconButton>
            )}
            <IconButton label="تغيير كلمة السر (غير متاح حالياً)" disabled>
              <Lock className="size-5" aria-hidden="true" />
            </IconButton>
            <IconButton label="عرض التفاصيل" onClick={() => void navigate(`/users/${r.id}`)}>
              <Eye className="size-5" aria-hidden="true" />
            </IconButton>
          </span>
        );
      },
    },
  ];

  const meta = data?.meta;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="إدارة المستخدمون" />

      <FilterBar
        action={
          <Button onClick={() => setFormOpen(true)} className="min-w-36">
            إضافة
          </Button>
        }
      >
        <SearchField
          label="بحث"
          placeholder="ابحث بالاسم أو البريد الالكتروني"
          value={filters.searchInput}
          onChange={filters.setSearchInput}
        />
        <StatusFilterSelect value={filters.status} onChange={filters.setStatus} />
        <Field label="نوع الحساب" htmlFor="role-filter">
          <Select
            id="role-filter"
            value={listSort.role}
            onChange={(e) => listSort.setRole(e.target.value)}
            options={[
              { value: "", label: "الكل" },
              { value: "CUSTOMER", label: ROLE_LABELS.CUSTOMER },
              { value: "EMPLOYEE", label: ROLE_LABELS.EMPLOYEE },
              { value: "ADMIN", label: ROLE_LABELS.ADMIN },
            ]}
          />
        </Field>
        <Field label="الترتيب" htmlFor="sort-filter">
          <Select id="sort-filter" value={listSort.sort} onChange={(e) => listSort.setSort(e.target.value)} options={USER_SORT_OPTIONS} />
        </Field>
      </FilterBar>

      {isLoading ? (
        <Spinner />
      ) : isError ? (
        <EmptyState
          tone="error"
          title="تعذر تحميل المستخدمين"
          action={<Button onClick={() => void refetch()}>إعادة المحاولة</Button>}
        />
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={data?.data ?? []}
            rowKey={(r) => r.id}
            empty={<EmptyState title="لا يوجد مستخدمون" description="غيّر الفلاتر أو أضف موظفاً." />}
          />
          <Pagination page={meta?.page ?? filters.page} totalPages={meta?.totalPages ?? 1} onChange={filters.setPage} />
        </>
      )}

      {formOpen && <EmployeeFormModal open onClose={() => setFormOpen(false)} />}

      <ConfirmDialog
        open={!!deactivating}
        title="هل تريد تعطيل الحساب؟"
        confirmLabel="تعطيل"
        loading={deactivate.isPending}
        onConfirm={() => void confirmDeactivate()}
        onClose={() => setDeactivating(null)}
      />
    </div>
  );
}
