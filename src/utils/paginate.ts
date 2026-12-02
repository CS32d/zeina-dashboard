/** Client side paging for lists the API returns in one piece. */
export function paginate<T>(rows: T[], page: number, limit: number) {
  const totalPages = Math.max(1, Math.ceil(rows.length / limit));
  const current = Math.min(page, totalPages);
  return {
    page: current,
    totalPages,
    rows: rows.slice((current - 1) * limit, current * limit),
  };
}
