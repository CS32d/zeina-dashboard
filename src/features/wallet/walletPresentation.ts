// نفس تسميات صفحة محفظة العميل حتى تتطابق التجربة بين الموقعين.
export const transactionLabels: Record<string, string> = {
  TOPUP: "شحن الرصيد",
  HOLD: "حجز مبلغ",
  RELEASE: "تحرير مبلغ محجوز",
  RENT_CHARGE: "تكلفة التأجير",
  CANCEL_FEE: "رسوم الإلغاء",
  LATE_FEE: "رسوم التأخير",
  COMPENSATION: "تعويض",
  INSURANCE_REFUND: "استرداد التأمين",
};

/** اتجاه المبلغ: داخل (in) أو خارج (out)، أو null إذا لم يكن للنوع اتجاه ثابت. */
export function directionOf(type: string): "in" | "out" | null {
  if (["TOPUP", "RELEASE", "INSURANCE_REFUND"].includes(type)) return "in";
  if (["HOLD", "RENT_CHARGE", "CANCEL_FEE", "LATE_FEE"].includes(type)) {
    return "out";
  }

  return null;
}
