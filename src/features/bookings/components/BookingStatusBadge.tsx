import type { BookingStatus } from "@/types/bookings.types";
import { cn } from "@/utils/cn";
import { BOOKING_STATUS_COLORS, BOOKING_STATUS_LABELS } from "../bookingStatus";

export default function BookingStatusBadge({ status }: { status: BookingStatus }) {
  return (
    <span
      className={cn(
        "inline-flex min-w-20 items-center justify-center rounded px-3 py-0.5 text-xs font-bold text-white",
        BOOKING_STATUS_COLORS[status] ?? "bg-[#a8877e]",
      )}
    >
      {BOOKING_STATUS_LABELS[status] ?? status}
    </span>
  );
}
