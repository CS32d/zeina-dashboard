import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { bookingsApi } from "@/services/bookings.service";
import type { BookingsQuery, InspectionLineInput } from "@/types/bookings.types";

const KEY = ["bookings"] as const;

export const useBookings = (params: BookingsQuery = {}) =>
  useQuery({ queryKey: [...KEY, "list", params], queryFn: () => bookingsApi.list(params) });

export const useBooking = (id: number) =>
  useQuery({ queryKey: [...KEY, id], queryFn: () => bookingsApi.get(id).then((r) => r.data), enabled: id > 0 });

function useInvalidating<TVars, TRes>(fn: (v: TVars) => Promise<TRes>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: () => qc.invalidateQueries({ queryKey: KEY }) });
}

export const useAcceptBooking = () => useInvalidating((id: number) => bookingsApi.accept(id));
export const useRejectBooking = () =>
  useInvalidating((v: { id: number; reason?: string }) => bookingsApi.reject(v.id, v.reason));
export const useDeliverBooking = () => useInvalidating((id: number) => bookingsApi.deliver(id));
export const useReturnBooking = () => useInvalidating((id: number) => bookingsApi.markReturned(id));
export const useInspectBooking = () =>
  useInvalidating((v: { id: number; items: InspectionLineInput[] }) => bookingsApi.inspect(v.id, v.items));
