import { api } from "@/services/api";
import { unwrap } from "@/services/unwrap";
import type { EventType, EventTypesQuery } from "@/types/event-types.types";
import type {
  CreateEventTypeInput,
  UpdateEventTypeInput,
} from "@/schemas/event-types.schema";

export const eventTypesApi = {
  list: (params: EventTypesQuery = {}) =>
    unwrap<EventType[]>(api.get("/event-types", { params })),
  create: (d: CreateEventTypeInput) =>
    unwrap<EventType>(api.post("/event-types", d)),
  update: (id: number, d: UpdateEventTypeInput) =>
    unwrap<EventType>(api.patch(`/event-types/${id}`, d)),
};
