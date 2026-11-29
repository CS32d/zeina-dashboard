import { z } from "zod";

export const updateMeSchema = z.object({
  name: z.string().min(2).optional(),
  phone: z.string().optional(),
});
export const createEmployeeSchema = z.object({
  name: z.string().min(2, "الاسم قصير"),
  email: z.string().email("بريد غير صالح"),
  phone: z.string().optional(),
  password: z.string().min(8, "كلمة السر 8 أحرف على الأقل"),
});

export type UpdateMeInput = z.infer<typeof updateMeSchema>;
export type CreateEmployeeInput = z.infer<typeof createEmployeeSchema>;
