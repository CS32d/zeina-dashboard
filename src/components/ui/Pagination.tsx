import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/utils/cn";

interface PaginationProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}

/** 1, 2, 3, 4 ... 10 style page list with السابق / التالي. */
function pageList(page: number, total: number): (number | "gap")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const set = new Set([1, 2, total, total - 1, page - 1, page, page + 1]);
  const pages = [...set].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const out: (number | "gap")[] = [];
  pages.forEach((p, i) => {
    if (i > 0 && p - pages[i - 1] > 1) out.push("gap");
    out.push(p);
  });
  return out;
}

const base =
  "inline-flex h-10 min-w-10 items-center justify-center rounded-lg border border-taupe px-3 text-sm shadow-sm transition-colors disabled:opacity-40";

export default function Pagination({ page, totalPages, onChange }: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <nav aria-label="الصفحات" className="flex flex-wrap items-center justify-center gap-2">
      <button
        type="button"
        className={cn(base, "gap-1 bg-white font-display font-bold enabled:hover:bg-brand-soft")}
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        <ChevronRight className="size-4" aria-hidden="true" />
        السابق
      </button>

      {pageList(page, totalPages).map((p, i) =>
        p === "gap" ? (
          <span key={`gap-${i}`} className={cn(base, "pointer-events-none bg-white")}>
            ...
          </span>
        ) : (
          <button
            key={p}
            type="button"
            aria-current={p === page ? "page" : undefined}
            className={cn(base, p === page ? "border-brand bg-brand text-white" : "bg-white hover:bg-brand-soft")}
            onClick={() => onChange(p)}
          >
            {p}
          </button>
        ),
      )}

      <button
        type="button"
        className={cn(base, "gap-1 bg-white font-display font-bold enabled:hover:bg-brand-soft")}
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
      >
        التالي
        <ChevronLeft className="size-4" aria-hidden="true" />
      </button>
    </nav>
  );
}
