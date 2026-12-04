import type { LucideIcon } from "lucide-react";

interface Props {
  label: string;
  value: string | number;
  icon?: LucideIcon;
  revenue?: boolean;
  /** حجم الخط حسب التصميم: 18 أو 24 بكسل */
  labelSize?: "sm" | "lg";
}

export default function StatCard({
  label,
  value,
  icon: Icon,
  revenue,
  labelSize = "lg",
}: Props) {
  return (
    <article className="overview-stat">
      <div className="overview-stat-head">
        {Icon && (
          <Icon className="overview-stat-icon" aria-hidden="true" />
        )}
        <h2 className={labelSize === "sm" ? "is-sm" : "is-lg"}>
          {label}
        </h2>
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
