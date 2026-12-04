import { useMemo } from "react";
import { useItems } from "@/hooks/useItems";

/** خريطة itemId إلى رابط الصورة. الداشبورد لا يرجع صور، فنقرأها من GET /items. */
export function useItemImages() {
  const query = useItems({ limit: 100 });
  return useMemo(() => {
    const map = new Map<number, string>();
    for (const item of query.data?.data ?? []) {
      if (item.imageUrl) map.set(item.id, item.imageUrl);
    }
    return map;
  }, [query.data]);
}
