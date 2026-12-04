import { useState } from "react";
import { CalendarDays } from "lucide-react";
import type { DashboardRange } from "@/types/dashboard.types";

interface Props {
  initial: DashboardRange;
  onApply: (range: DashboardRange) => void;
}

/** يطبق الفلتر تلقائياً عند اكتمال التاريخين (التصميم بدون زر). */
export default function OverviewDateFilter({
  initial,
  onApply,
}: Props) {
  const [range, setRange] = useState(initial);

  const change = (next: DashboardRange) => {
    setRange(next);
    if (next.from && next.to && next.from <= next.to) {
      onApply(next);
    }
  };

  const invalid = !!range.from && !!range.to && range.from > range.to;

  return (
    <div className="fig-filter">
      <label>
        <span>من تاريخ</span>
        <div className="fig-date">
          <input
            type="date"
            dir="ltr"
            value={range.from}
            max={range.to || undefined}
            aria-invalid={invalid}
            onChange={(e) =>
              change({ ...range, from: e.target.value })
            }
          />
          <CalendarDays aria-hidden="true" />
        </div>
      </label>

      <label>
        <span>الى تاريخ</span>
        <div className="fig-date">
          <input
            type="date"
            dir="ltr"
            value={range.to}
            min={range.from || undefined}
            aria-invalid={invalid}
            onChange={(e) =>
              change({ ...range, to: e.target.value })
            }
          />
          <CalendarDays aria-hidden="true" />
        </div>
      </label>

      {invalid && (
        <p role="alert" className="fig-filter-error">
          تاريخ البداية يجب أن يسبق تاريخ النهاية
        </p>
      )}
    </div>
  );
}
