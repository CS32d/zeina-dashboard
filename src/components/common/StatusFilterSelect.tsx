import { Field, Select } from "@/components/ui";
import type { StatusFilter } from "@/hooks/useListFilters";

interface StatusFilterSelectProps {
  value: StatusFilter;
  onChange: (value: StatusFilter) => void;
}

/** "الحالات" dropdown used by every list filter bar. */
export default function StatusFilterSelect({ value, onChange }: StatusFilterSelectProps) {
  return (
    <Field label="الحالات" htmlFor="status-filter">
      <Select
        id="status-filter"
        value={value}
        onChange={(event) => onChange(event.target.value as StatusFilter)}
        options={[
          { value: "", label: "الكل" },
          { value: "active", label: "نشط" },
          { value: "inactive", label: "غير نشط" },
        ]}
      />
    </Field>
  );
}
