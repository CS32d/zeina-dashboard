import { z } from "zod";

export const packageItemSchema = z.object({
  itemId: z.number().int().positive(),
  quantity: z.number().int().min(1, "الكمية 1 على الأقل"),
});
export const createPackageSchema = z.object({
  name: z.string().min(1, "الاسم مطلوب").max(100, "100 حرف كحد أقصى"),
  description: z.string().optional(),
  installationInstructions: z.string().optional(),
  dailyPrice: z.number().min(0),
  items: z.array(packageItemSchema).min(1, "أضف قطعة واحدة على الأقل"),
});
// إرسال items في التعديل يستبدل محتوى الباقة كاملا
export const updatePackageSchema = createPackageSchema.partial().extend({
  isActive: z.boolean().optional(),
});

export type CreatePackageInput = z.infer<typeof createPackageSchema>;
export type UpdatePackageInput = z.infer<typeof updatePackageSchema>;
