import { api } from "@/services/api";
import { unwrap } from "@/services/unwrap";
import type {
  BookingDetails,
  BookingListItem,
  BookingsQuery,
  InspectionLineInput,
  InspectSettlement,
} from "@/types/bookings.types";

export const bookingsApi = {
  list: (params: BookingsQuery = {}) => unwrap<BookingListItem[]>(api.get("/bookings", { params })),
  get: (id: number) => unwrap<BookingDetails>(api.get(`/bookings/${id}`)),
  accept: (id: number) => unwrap<{ id: number; status: string }>(api.patch(`/bookings/${id}/accept`)),
  reject: (id: number, reason?: string) =>
    unwrap<{ id: number; status: string; refunded: string }>(
      api.patch(`/bookings/${id}/reject`, reason ? { reason } : {}),
    ),
  deliver: (id: number) =>
    unwrap<{ id: number; status: string; charged: string; insuranceHeld: string }>(
      api.patch(`/bookings/${id}/deliver`),
    ),
  markReturned: (id: number) =>
    unwrap<{ id: number; status: string; returnedAt: string; lateDays: number; lateFee: string }>(
      api.patch(`/bookings/${id}/return`),
    ),
  inspect: (id: number, items: InspectionLineInput[]) =>
    unwrap<{ id: number; status: string; settlement: InspectSettlement }>(
      api.patch(`/bookings/${id}/inspect`, { items }),
    ),
};
