import { Minus, Pencil, Plus, Trash2 } from "lucide-react";
import { IconButton, Select } from "@/components/ui";
import type { SelectOption } from "@/components/ui/Select";

interface PackageContentRowProps {
  name: string;
  quantity: number;
  editing: boolean;
  options: SelectOption[];
  itemId: number;
  onQuantity: (next: number) => void;
  onToggleEdit: () => void;
  onChangeItem: (itemId: number) => void;
  onRemove: () => void;
}

/** One line in "محتويات الباقة": name, − 1 +, edit and remove. */
export default function PackageContentRow({
  name,
  quantity,
  editing,
  options,
  itemId,
  onQuantity,
  onToggleEdit,
  onChangeItem,
  onRemove,
}: PackageContentRowProps) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gold bg-brand-soft px-5 py-4">
      <div className="min-w-0 flex-1 basis-48">
        {editing ? (
          <Select
            aria-label="تغيير القطعة"
            value={String(itemId)}
            options={options}
            onChange={(e) => onChangeItem(Number(e.target.value))}
          />
        ) : (
          <span className="font-display text-xl font-bold">{name}</span>
        )}
      </div>

      <div className="flex items-center gap-3" role="group" aria-label={`كمية ${name}`}>
        <button
          type="button"
          aria-label="إنقاص الكمية"
          disabled={quantity <= 1}
          onClick={() => onQuantity(quantity - 1)}
          className="flex size-7 items-center justify-center rounded-md bg-brand text-white disabled:opacity-40"
        >
          <Minus className="size-4" aria-hidden="true" />
        </button>
        <span className="min-w-6 text-center text-2xl font-bold" aria-live="polite">
          {quantity}
        </span>
        <button
          type="button"
          aria-label="زيادة الكمية"
          onClick={() => onQuantity(quantity + 1)}
          className="flex size-7 items-center justify-center rounded-md bg-brand text-white"
        >
          <Plus className="size-4" aria-hidden="true" />
        </button>
      </div>

      <div className="flex items-center gap-1">
        <IconButton label={editing ? "إنهاء التعديل" : "تغيير القطعة"} onClick={onToggleEdit}>
          <Pencil className="size-5" aria-hidden="true" />
        </IconButton>
        <IconButton label="إزالة من الباقة" onClick={onRemove}>
          <Trash2 className="size-5" aria-hidden="true" />
        </IconButton>
      </div>
    </li>
  );
}
