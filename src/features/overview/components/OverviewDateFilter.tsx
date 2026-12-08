import { useState } from "react";
import Field from "@/components/ui/Field";
import Input from "@/components/ui/Input";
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
      <Field label="من تاريخ" htmlFor="overview-from" className="w-[min(100%,18.75rem)]">
        <Input
          id="overview-from"
          type="date"
          className="!h-[clamp(2.25rem,5.4vh,2.75rem)] !text-sm"
          value={range.from}
          max={range.to || undefined}
          invalid={invalid}
          onChange={(e) => change({ ...range, from: e.target.value })}
        />
      </Field>

      <Field label="إلى تاريخ" htmlFor="overview-to" className="w-[min(100%,18.75rem)]">
        <Input
          id="overview-to"
          type="date"
          className="!h-[clamp(2.25rem,5.4vh,2.75rem)] !text-sm"
          value={range.to}
          min={range.from || undefined}
          invalid={invalid}
          onChange={(e) => change({ ...range, to: e.target.value })}
        />
      </Field>

      {invalid && (
        <p role="alert" className="fig-filter-error">
          تاريخ البداية يجب أن يسبق تاريخ النهاية
        </p>
      )}
    </div>
  );
}
