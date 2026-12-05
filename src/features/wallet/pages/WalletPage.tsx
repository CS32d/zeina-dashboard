import { useState } from "react";
import { RefreshCw } from "lucide-react";

import {
  Button,
  Card,
  DataTable,
  PageHeader,
  Pagination,
  Select,
  Spinner,
} from "@/components/ui";
import type { Column } from "@/components/ui";
import { useTransactions, useWallet } from "@/hooks/useWallet";
import type { WalletTransaction } from "@/types/wallet.types";
import { formatDate, formatDollar, toNumber } from "@/utils/format";
import { getErrorMessage } from "@/utils/getErrorMessage";
import { directionOf, transactionLabels } from "../walletPresentation";

const PAGE_SIZE = 10;

const TYPE_OPTIONS = Object.entries(transactionLabels).map(([value, label]) => ({
  value,
  label,
}));

/**
 * محفظة المستخدم الحالي (أدمن أو موظف): الرصيد المتاح وسجل العمليات فقط،
 * عبر GET /wallet/me وGET /wallet/transactions.
 */
export default function WalletPage() {
  const [page, setPage] = useState(1);
  const [typeFilter, setTypeFilter] = useState("");

  const balance = useWallet();
  const transactions = useTransactions({
    page,
    limit: PAGE_SIZE,
    ...(typeFilter ? { type: typeFilter } : {}),
  });

  const rows = transactions.data?.data ?? [];
  const meta = transactions.data?.meta;
  const busy = balance.isFetching || transactions.isFetching;

  function refresh() {
    void balance.refetch();
    void transactions.refetch();
  }

  const columns: Column<WalletTransaction>[] = [
    { key: "id", header: "رقم", cell: (r) => r.id, sortValue: (r) => r.id, className: "w-20" },
    {
      key: "type",
      header: "الوصف",
      cell: (r) => transactionLabels[r.type] ?? r.type,
      sortValue: (r) => transactionLabels[r.type] ?? r.type,
    },
    {
      key: "direction",
      header: "نوع العملية",
      cell: (r) => {
        const kind = directionOf(r.type);
        if (!kind) return "-";
        return (
          <span
            className={
              kind === "in"
                ? "inline-block rounded-full bg-green-100 px-3 py-1 text-sm font-bold text-green-700"
                : "inline-block rounded-full bg-red-100 px-3 py-1 text-sm font-bold text-red-700"
            }
          >
            {kind === "in" ? "إيداع" : "دفع"}
          </span>
        );
      },
    },
    {
      key: "amount",
      header: "المبلغ",
      cell: (r) => {
        const kind = directionOf(r.type);
        return (
          <strong dir="ltr" className={kind === "out" ? "text-danger" : "text-green-700"}>
            {kind === "out" ? "-" : ""}
            {formatDollar(Math.abs(toNumber(r.amount)))}
          </strong>
        );
      },
      sortValue: (r) => toNumber(r.amount),
    },
    {
      key: "bookingId",
      header: "رقم الحجز",
      cell: (r) => r.bookingId ?? "-",
      sortValue: (r) => r.bookingId ?? 0,
    },
    {
      key: "createdAt",
      header: "التاريخ",
      cell: (r) => formatDate(r.createdAt),
      sortValue: (r) => r.createdAt,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="المحفظة"
        actions={
          <Button
            variant="secondary"
            size="sm"
            icon={<RefreshCw className="size-4" aria-hidden="true" />}
            disabled={busy}
            onClick={refresh}
          >
            تحديث
          </Button>
        }
      />

      {balance.isPending ? (
        <div className="flex justify-center p-6">
          <Spinner />
        </div>
      ) : balance.isError ? (
        <p role="alert" className="text-danger">
          {getErrorMessage(balance.error)}
        </p>
      ) : (
        <Card className="max-w-md">
          <h2 className="mb-2 font-display text-xl font-bold">الرصيد المتاح</h2>
          <p dir="ltr" className="text-3xl font-bold text-brand">
            {formatDollar(balance.data?.availableBalance)}
          </p>
        </Card>
      )}

      <Card title="سجل العمليات">
        <div className="mb-4 max-w-xs">
          <Select
            aria-label="نوع العملية"
            options={TYPE_OPTIONS}
            placeholder="كل العمليات"
            value={typeFilter}
            onChange={(event) => {
              setTypeFilter(event.target.value);
              setPage(1);
            }}
          />
        </div>

        {transactions.isPending ? (
          <div className="flex justify-center p-10">
            <Spinner />
          </div>
        ) : transactions.isError ? (
          <p role="alert" className="text-danger">
            {getErrorMessage(transactions.error)}
          </p>
        ) : (
          <>
            <DataTable
              columns={columns}
              rows={rows}
              rowKey={(r) => r.id}
              empty={
                <p className="p-8 text-center text-muted">لا توجد عمليات</p>
              }
            />
            {meta && meta.totalPages > 1 && (
              <div className="mt-4">
                <Pagination
                  page={meta.page}
                  totalPages={meta.totalPages}
                  onChange={setPage}
                />
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  );
}
