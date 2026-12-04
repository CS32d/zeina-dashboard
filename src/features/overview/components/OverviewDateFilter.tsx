import { useState } from "react";
import type { DashboardRange } from "@/types/dashboard.types";

interface Props {
  initial: DashboardRange;
  onApply: (range: DashboardRange) => void;
}

export default function OverviewDateFilter({
  initial,
  onApply,
}: Props) {
  const [range, setRange] = useState(initial);

  return (
    <form
      className="overview-panel overview-filter"
      onSubmit={(event) => {
        event.preventDefault();
        if (range.from && range.to && range.from <= range.to) {
          onApply(range);
        }
      }}
    >
      <label>
        <span>من تاريخ</span>
        <input
          type="date"
          dir="ltr"
          required
          value={range.from}
          max={range.to}
          onChange={(e) => setRange({
            ...range, from: e.target.value,
          })}
        />
      </label>

      <label>
        <span>إلى تاريخ</span>
        <input
          type="date"
          dir="ltr"
          required
          value={range.to}
          min={range.from}
          onChange={(e) => setRange({
            ...range, to: e.target.value,
          })}
        />
      </label>

      <button type="submit" className="overview-button">
        تطبيق
      </button>
    </form>
  );
}
