import { Search } from "lucide-react";
import { Field, Input } from "@/components/ui";

interface SearchFieldProps {
  label?: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}

export default function SearchField({ label = "بحث", placeholder, value, onChange }: SearchFieldProps) {
  return (
    <Field label={label} htmlFor="list-search">
      <Input
        id="list-search"
        type="search"
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        icon={<Search className="size-5" aria-hidden="true" />}
      />
    </Field>
  );
}
