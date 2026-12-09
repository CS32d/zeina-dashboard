import { isAxiosError } from "axios";
import type { BookingStatus } from "@/types/bookings.types";
import { translateBackendMessage } from "@/utils/backendMessage";
import { getErrorMessage } from "@/utils/getErrorMessage";

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  PENDING: "قيد المراجعة",
  ACCEPTED: "مقبول",
  REJECTED: "مرفوض",
  CANCELLED: "ملغي",
  IN_PROGRESS: "قيد التنفيذ",
  RETURNED: "تم الإرجاع",
  COMPLETED: "مكتمل",
};

export const BOOKING_STATUS_COLORS: Record<BookingStatus, string> = {
  PENDING: "bg-[#c99a2e]",
  ACCEPTED: "bg-success",
  REJECTED: "bg-danger",
  CANCELLED: "bg-[#a8877e]",
  IN_PROGRESS: "bg-brand",
  RETURNED: "bg-[#6b7fa3]",
  COMPLETED: "bg-ink",
};

export const BOOKING_STATUS_OPTIONS: { value: "" | BookingStatus; label: string }[] = [
  { value: "", label: "الكل" },
  ...(Object.keys(BOOKING_STATUS_LABELS) as BookingStatus[]).map((s) => ({
    value: s,
    label: BOOKING_STATUS_LABELS[s],
  })),
];

export const FULFILLMENT_LABELS = { DELIVERY: "توصيل", SELF_PICKUP: "استلام ذاتي" } as const;

/**
 * getErrorMessage turns every 409 into "already exists"; here a 409 is a
 * status clash, so its own sentence wins. It is still English on the wire, so
 * it goes through the same Arabic translation as every other message.
 */
export function getBookingError(error: unknown) {
  if (isAxiosError(error) && error.response?.status === 409) {
    const message: unknown = (error.response.data as { message?: unknown } | undefined)?.message;
    const translated = translateBackendMessage(typeof message === "string" ? message : null);
    return translated ?? "لا يمكن تنفيذ هذا الإجراء على الحجز بحالته الحالية";
  }
  return getErrorMessage(error);
}
