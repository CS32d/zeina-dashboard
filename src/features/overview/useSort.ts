import { useMemo, useState } from "react";

type Dir = "asc" | "desc";

/** ترتيب محلي لجدول صغير: الضغط على العنوان يبدل الاتجاه. */
export function useSort<T>(
  rows: T[],
  accessors: Record<string, (row: T) => string | number>,
) {
  const [state, setState] = useState<{ key: string; dir: Dir } | null>(null);

  const sorted = useMemo(() => {
    if (!state) return rows;
    const get = accessors[state.key];
    const sign = state.dir === "asc" ? 1 : -1;
    return [...rows].sort((a, b) => {
      const x = get(a);
      const y = get(b);
      if (typeof x === "number" && typeof y === "number") {
        return (x - y) * sign;
      }
      return String(x).localeCompare(String(y), "ar") * sign;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, state]);

  const toggle = (key: string) =>
    setState((prev) =>
      prev?.key === key
        ? { key, dir: prev.dir === "asc" ? "desc" : "asc" }
        : { key, dir: "asc" },
    );

  return { sorted, state, toggle };
}
