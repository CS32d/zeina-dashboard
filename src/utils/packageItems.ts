import type { Item } from "@/types/items.types";
import type { PackageItem } from "@/types/packages.types";

/** Resolves a package line to a readable name, whatever shape the API returns. */
export function packageItemName(line: PackageItem, itemsById: Map<number, Item>): string {
  const nested = (line as { item?: { name?: unknown } }).item?.name;
  if (typeof nested === "string" && nested) return nested;
  if (typeof line.name === "string" && line.name) return line.name;
  return itemsById.get(line.itemId)?.name ?? `قطعة #${line.itemId}`;
}

/** `itemId` can also arrive nested as `item.id`. */
export function normalizeLines(lines: PackageItem[] | undefined): { itemId: number; quantity: number }[] {
  return (lines ?? []).map((line) => ({
    itemId: Number(line.itemId ?? (line as { item?: { id?: unknown } }).item?.id),
    quantity: Number(line.quantity) || 1,
  }));
}
