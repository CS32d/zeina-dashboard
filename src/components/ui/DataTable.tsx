import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { ArrowDownUp } from "lucide-react";
import { cn } from "@/utils/cn";

export interface Column<T> {
  key: string;
  header: string;
  cell: (row: T, index: number) => ReactNode;
  /** Return a comparable value to make the column sortable (sorts the visible page). */
  sortValue?: (row: T) => string | number;
  className?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string | number;
  empty?: ReactNode;
}

/**
 * Striped table from the design. On screens under `md` every row becomes a
 * card and each cell shows its column header as a label.
 */
export default function DataTable<T>({ columns, rows, rowKey, empty }: DataTableProps<T>) {
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 } | null>(null);

  const sorted = useMemo(() => {
    const column = columns.find((c) => c.key === sort?.key);
    if (!sort || !column?.sortValue) return rows;
    const get = column.sortValue;
    return [...rows].sort((a, b) => {
      const x = get(a);
      const y = get(b);
      const result = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), "ar");
      return result * sort.dir;
    });
  }, [rows, columns, sort]);

  function toggleSort(key: string) {
    setSort((current) => (current?.key === key ? (current.dir === 1 ? { key, dir: -1 } : null) : { key, dir: 1 }));
  }

  if (rows.length === 0) {
    return <div className="rounded-card bg-white shadow-card">{empty}</div>;
  }

  return (
    <div className="overflow-hidden rounded-card bg-white shadow-card">
      <table className="block w-full border-collapse text-center md:table">
        <thead className="hidden md:table-header-group">
          <tr className="border border-taupe bg-brand-soft">
            {columns.map((c) => (
              <th
                key={c.key}
                scope="col"
                aria-sort={sort?.key === c.key ? (sort.dir === 1 ? "ascending" : "descending") : undefined}
                className={cn("h-[3.25rem] px-3 font-display text-sm font-bold text-ink", c.className)}
              >
                {c.sortValue ? (
                  <button
                    type="button"
                    onClick={() => toggleSort(c.key)}
                    className="inline-flex items-center gap-1.5 hover:text-brand"
                  >
                    {c.header}
                    <ArrowDownUp className="size-3.5 text-muted" aria-hidden="true" />
                  </button>
                ) : (
                  c.header
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="block md:table-row-group">
          {sorted.map((row, index) => (
            <tr
              key={rowKey(row)}
              className={cn(
                "block border-b border-line p-3 md:table-row md:border-0 md:p-0",
                index % 2 === 0 ? "bg-sand" : "bg-white",
              )}
            >
              {columns.map((c) => (
                <td
                  key={c.key}
                  data-label={c.header}
                  className={cn(
                    "flex items-center justify-between gap-4 px-3 py-2 text-sm before:font-display before:font-bold before:text-brand before:content-[attr(data-label)] md:table-cell md:h-14 md:py-0 md:align-middle md:before:content-none",
                    c.className,
                  )}
                >
                  <span className="min-w-0 break-words">{c.cell(row, index)}</span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
