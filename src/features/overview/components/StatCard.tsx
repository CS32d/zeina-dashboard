import type { LucideIcon } from "lucide-react";

interface Props {
  label: string;
  value: string | number;
  icon: LucideIcon;
  revenue?: boolean;
}

export default function StatCard({
  label,
  value,
  icon: Icon,
  revenue,
}: Props) {
  return (
    <article className="overview-stat">
      <div className="flex items-center justify-center gap-2">
        <Icon className="size-5 shrink-0" aria-hidden="true" />
        <h2 className="text-sm font-bold">{label}</h2>
      </div>
      <strong
        dir="ltr"
        className={revenue ? "overview-revenue-value" : ""}
      >
        {value}
      </strong>
    </article>
  );
}
