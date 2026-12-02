import type { VerificationStatus } from "@/services/verification.service";

export type VerificationTab = "ALL" | VerificationStatus;

export const STATUS_LABELS: Record<VerificationStatus, string> = {
  PENDING: "قيد المراجعة",
  APPROVED: "مقبولة",
  REJECTED: "مرفوضة",
};

/** Order follows the design (right to left in RTL). */
export const TAB_OPTIONS: { value: VerificationTab; label: string }[] = [
  { value: "ALL", label: "الكل" },
  { value: "APPROVED", label: "مقبولة" },
  { value: "PENDING", label: "قيد المراجعة" },
  { value: "REJECTED", label: "مرفوضة" },
];

export const ALL_STATUSES: VerificationStatus[] = ["PENDING", "APPROVED", "REJECTED"];
