import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { eventTypesApi } from "@/services/event-types.service";
import type { EventTypesQuery } from "@/types/event-types.types";
import type { UpdateEventTypeInput } from "@/schemas/event-types.schema";

const KEY = ["event-types"] as const;

const PAGE_LIMIT = 100; // API maximum
const MAX_PAGES = 20;

/**
 * The list page filters and pages on the client, so it needs every event type.
 * The API returns 10 per page by default; read pages of 100 until meta says it is done.
 */
async function listAllEventTypes(params: EventTypesQuery) {
  const first = await eventTypesApi.list({ ...params, page: 1, limit: PAGE_LIMIT });
  const rows = [...first.data];
  let meta = first.meta;
  for (let page = 2; page <= MAX_PAGES && meta?.hasNextPage; page += 1) {
    const next = await eventTypesApi.list({ ...params, page, limit: PAGE_LIMIT });
    rows.push(...next.data);
    meta = next.meta;
  }
  return { ...first, data: rows };
}

export const useEventTypes = (params: EventTypesQuery = {}) =>
  useQuery({ queryKey: [...KEY, params], queryFn: () => listAllEventTypes(params) });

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
