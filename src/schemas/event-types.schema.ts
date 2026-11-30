import { z } from "zod";

export const createEventTypeSchema = z.object({
  name: z.string().min(1, "الاسم مطلوب").max(50, "50 حرفا كحد أقصى"),
});
export const updateEventTypeSchema = z.object({
  name: z.string().min(1).max(50).optional(),
  isActive: z.boolean().optional(),
});
export type CreateEventTypeInput = z.infer<typeof createEventTypeSchema>;
export type UpdateEventTypeInput = z.infer<typeof updateEventTypeSchema>;
