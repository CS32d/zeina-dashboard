import { useSearchParams } from "react-router";
import type { Role } from "@/types/api.types";
import type { UsersQuery } from "@/types/users.types";

/** One select drives both API params: sortBy and sortOrder. */
export const USER_SORT_OPTIONS: { value: string; label: string }[] = [
  { value: "id:desc", label: "الأحدث أولاً" },
  { value: "id:asc", label: "الأقدم أولاً" },
  { value: "name:asc", label: "الاسم (أ - ي)" },
  { value: "name:desc", label: "الاسم (ي - أ)" },
  { value: "email:asc", label: "البريد (أ - ي)" },
  { value: "createdAt:desc", label: "تاريخ الإنشاء (الأحدث)" },
  { value: "createdAt:asc", label: "تاريخ الإنشاء (الأقدم)" },
];

const SORT_VALUES = USER_SORT_OPTIONS.map((o) => o.value);
const ROLES: Role[] = ["CUSTOMER", "EMPLOYEE", "ADMIN"];

/** Role and sort for the users lists, kept in the URL next to page/search/status. */
export function useUserListSort() {
  const [params, setParams] = useSearchParams();
  const rawRole = params.get("role") as Role | null;
  const role: Role | "" = rawRole && ROLES.includes(rawRole) ? rawRole : "";
  const rawSort = params.get("sort") ?? "";
  const sort = SORT_VALUES.includes(rawSort) ? rawSort : "id:desc";
  const [sortBy, sortOrder] = sort.split(":") as [NonNullable<UsersQuery["sortBy"]>, "asc" | "desc"];

  function update(key: string, value: string | null) {
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (value) next.set(key, value);
        else next.delete(key);
        next.delete("page");
        return next;
      },
      { replace: true },
    );
  }

  return {
    role,
    sort,
    sortBy,
    sortOrder,
    setRole: (value: string) => update("role", value || null),
    setSort: (value: string) => update("sort", value === "id:desc" ? null : value),
  };
}
