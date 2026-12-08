// تسميات محفظة الشركة في لوحة التحكم (الأدمن/الموظف). تختلف عن تسميات محفظة العميل لأنها سجل إيرادات الشركة.
export const transactionLabels: Record<string, string> = {
  TOPUP: "إضافة رصيد",
  HOLD: "مبلغ تأمين محجوز",
  RELEASE: "تحرير مبلغ التأمين",
  RENT_CHARGE: "إيراد الإيجار",
  CANCEL_FEE: "إيراد رسوم الإلغاء",
  LATE_FEE: "إيراد رسوم التأخير",
  COMPENSATION: "تعويض أضرار",
  INSURANCE_REFUND: "إرجاع التأمين للعميل",
};

/**
 * اتجاه المبلغ من جهة محفظة الشركة: وارد (in) أو صادر (out)، أو null إذا لم يكن للنوع اتجاه ثابت.
 * افتراض: التعويض وارد، وإرجاع التأمين صادر (لم يُتحقق من بيانات حقيقية).
 */
export function directionOf(type: string): "in" | "out" | null {
  if (["TOPUP", "RELEASE", "RENT_CHARGE", "CANCEL_FEE", "LATE_FEE", "COMPENSATION"].includes(type)) return "in";
  if (["HOLD", "INSURANCE_REFUND"].includes(type)) {
    return "out";
  }

  return null;
}
