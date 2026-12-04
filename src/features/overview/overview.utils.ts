export const revenueTypes: Record<string, {
  label: string;
  color: string;
}> = {
  RENT_CHARGE: { label: "رسوم التأجير", color: "#5b8a67" },
  CANCEL_FEE: { label: "رسوم الإلغاء", color: "#e8a0a0" },
  LATE_FEE: { label: "رسوم التأخير", color: "#d8b569" },
  COMPENSATION: { label: "التعويضات", color: "#702d43" },
};

export const bookingStatuses: Record<string, {
  label: string;
  color: string;
}> = {
  ACCEPTED: { label: "مقبول", color: "#5b8a67" },
  PENDING: { label: "قيد الانتظار", color: "#d8b569" },
  CANCELLED: { label: "ملغى", color: "#b8b8b8" },
  REJECTED: { label: "مرفوض", color: "#e8a0a0" },
  IN_PROGRESS: { label: "قيد التنفيذ", color: "#702d43" },
  RETURNED: { label: "تم الإرجاع", color: "#b99a68" },
  COMPLETED: { label: "مكتمل", color: "#365e43" },
};

export function getRevenueRows(values: Record<string, string>) {
  const keys = [...new Set([
    ...Object.keys(revenueTypes),
    ...Object.keys(values),
  ])];

  return keys.map((key) => ({
    key,
    label: revenueTypes[key]?.label ?? key,
    color: revenueTypes[key]?.color ?? "#b8a498",
    amount: values[key] ?? "0",
    value: Number(values[key] ?? "0"),
  }));
}

export function defaultRange() {
  const now = new Date();
  const from = new Date(now.getTime() - 29 * 86400000);

  return {
    from: from.toISOString().slice(0, 10),
    to: now.toISOString().slice(0, 10),
  };
}
