import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { eventTypesApi } from "@/services/event-types.service";
import type { EventTypesQuery } from "@/types/event-types.types";
import type { UpdateEventTypeInput } from "@/schemas/event-types.schema";

const KEY = ["event-types"] as const;

export const useEventTypes = (params: EventTypesQuery = {}) =>
  useQuery({ queryKey: [...KEY, params], queryFn: () => eventTypesApi.list(params) });

export function useCreateEventType() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: eventTypesApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useUpdateEventType() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { id: number; data: UpdateEventTypeInput }) =>
      eventTypesApi.update(v.id, v.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}
