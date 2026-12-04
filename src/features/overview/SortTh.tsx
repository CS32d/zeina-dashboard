import { ArrowDownUp } from "lucide-react";

type Dir = "asc" | "desc";

export default function SortTh({
  label,
  sortKey,
  state,
  onToggle,
}: {
  label: string;
  sortKey: string;
  state: { key: string; dir: Dir } | null;
  onToggle: (key: string) => void;
}) {
  const active = state?.key === sortKey;
  return (
    <th
      aria-sort={
        active ? (state.dir === "asc" ? "ascending" : "descending") : "none"
      }
    >
      <button
        type="button"
        className="fig-sort"
        onClick={() => onToggle(sortKey)}
      >
        {label}
        <ArrowDownUp
          className={active ? "size-3 text-brand" : "size-3 opacity-60"}
          aria-hidden="true"
        />
      </button>
    </th>
  );
}
