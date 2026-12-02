import { cn } from "@/utils/cn";

interface SegmentedTabsProps<T extends string> {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  /** Accessible name of the group. */
  label: string;
  className?: string;
}

/** Wide pill tabs from the verification list: the selected one is filled maroon. */
export default function SegmentedTabs<T extends string>({
  options,
  value,
  onChange,
  label,
  className,
}: SegmentedTabsProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn("grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-4", className)}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
            className={cn(
              "h-12 rounded-2xl px-4 font-display text-lg font-bold transition-colors",
              selected ? "bg-brand text-white shadow-card" : "text-ink hover:bg-brand-soft",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
