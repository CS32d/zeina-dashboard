import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router";

export type StatusFilter = "" | "active" | "inactive";

/**
 * Page, text search and status filter for list pages.
 * Page and status live in the URL, the search text is debounced
 * so the API is not hit on every keystroke.
 */
export function useListFilters(debounceMs = 350) {
  const [params, setParams] = useSearchParams();

  const page = Math.max(1, Number(params.get("page")) || 1);
  const status = (params.get("status") ?? "") as StatusFilter;
  const urlSearch = params.get("search") ?? "";

  const [searchInput, setSearchInput] = useState(urlSearch);

  const update = useCallback(
    (patch: Record<string, string | null>) => {
      setParams(
        (current) => {
          const next = new URLSearchParams(current);
          Object.entries(patch).forEach(([key, value]) => {
            if (value) next.set(key, value);
            else next.delete(key);
          });
          return next;
        },
        { replace: true },
      );
    },
    [setParams],
  );

  useEffect(() => {
    if (searchInput === urlSearch) return;
    const timer = window.setTimeout(() => update({ search: searchInput.trim() || null, page: null }), debounceMs);
    return () => window.clearTimeout(timer);
  }, [searchInput, urlSearch, update, debounceMs]);

  return {
    page,
    status,
    search: urlSearch,
    searchInput,
    setSearchInput,
    setPage: (value: number) => update({ page: value > 1 ? String(value) : null }),
    setStatus: (value: StatusFilter) => update({ status: value || null, page: null }),
    isActive: status === "active" ? true : status === "inactive" ? false : undefined,
  };
}
