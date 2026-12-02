const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

/** 10/07/2026 */
export function formatDate(value?: string | null) {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "-" : dateFormatter.format(date);
}

export function toNumber(value: number | string | null | undefined) {
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? n : 0;
}

/** Table amounts follow the design: "10 $". */
export function formatDollar(value: number | string | null | undefined) {
  return `${toNumber(value).toLocaleString("en-US")} $`;
}

/** Details amounts follow the design: "1,250 ر.س". */
export function formatRiyal(value: number | string | null | undefined) {
  return `${toNumber(value).toLocaleString("en-US")} ر.س`;
}
