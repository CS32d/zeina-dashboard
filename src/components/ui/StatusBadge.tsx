import { cn } from "@/utils/cn";

interface StatusBadgeProps {
  active: boolean;
  activeLabel?: string;
  inactiveLabel?: string;
  className?: string;
}

/** Green "نشط" / taupe "غير نشط" pill used in every table. */
export default function StatusBadge({
  active,
  activeLabel = "نشط",
  inactiveLabel = "غير نشط",
  className,
}: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex min-w-14 items-center justify-center rounded px-3 py-0.5 text-xs font-bold text-white",
        active ? "bg-success" : "bg-[#a8877e]",
        className,
      )}
    >
      {active ? activeLabel : inactiveLabel}
    </span>
  );
}
