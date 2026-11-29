import { z } from "zod";

// المواصفة: name/email/password مطلوبة وphone اختياري. حد 8 أحرف قاعدة من عندي لا من المواصفة.
export const registerSchema = z.object({
  name: z.string().min(2, "الاسم قصير"),
  email: z.string().email("بريد غير صالح"),
  password: z.string().min(8, "كلمة السر 8 أحرف على الأقل"),
  phone: z.string().optional(),
});
export const loginSchema = z.object({
  email: z.string().email("بريد غير صالح"),
  password: z.string().min(1, "أدخل كلمة السر"),
});
// ملاحظة: تغيير كلمة السر للموظف فقط حسب المواصفة
export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "أدخل كلمة السر الحالية"),
  newPassword: z.string().min(8, "كلمة السر 8 أحرف على الأقل"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
