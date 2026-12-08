import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

interface FilterBarProps {
  /** Filter fields, start side of the row in RTL (right). */
  children: ReactNode;
  /** Primary action ("إضافة"), end side of the row (left in RTL). */
  action?: ReactNode;
  className?: string;
  /** Overrides the default two-column field grid. */
  gridClassName?: string;
}

/** White card that holds the search / status filters and the add button. */
export default function FilterBar({ children, action, className, gridClassName }: FilterBarProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 rounded-card border border-line bg-white p-4 shadow-card sm:flex-row sm:items-end sm:justify-between",
        className,
      )}
    >
      <div className={cn("grid flex-1 gap-4 sm:max-w-3xl sm:grid-cols-2", gridClassName)}>{children}</div>
      {action && <div className="flex sm:pb-0.5">{action}</div>}
    </div>
  );
}
