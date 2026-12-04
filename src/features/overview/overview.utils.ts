export const revenueTypes: Record<string, {
  label: string;
  color: string;
}> = {
  RENT_CHARGE: { label: "رسوم تأجير", color: "#618e6b" },
  CANCEL_FEE: { label: "رسوم إلغاء", color: "#e39598" },
  LATE_FEE: { label: "رسوم التاخير", color: "#ddb56d" },
  COMPENSATION: { label: "رسوم التعويضات", color: "#65293c" },
};

export const bookingStatuses: Record<string, {
  label: string;
  color: string;
}> = {
  ACCEPTED: { label: "مقبول", color: "#618e6b" },
  PENDING: { label: "قيد الانتظار", color: "#ddb56d" },
  CANCELLED: { label: "ملغى", color: "#c0bdbe" },
  REJECTED: { label: "مرفوض", color: "#e39598" },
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
