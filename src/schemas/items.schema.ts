import { z } from "zod";

const money = z.number().min(0, "لا يقبل قيمة سالبة");
const qty = z.number().int().min(0);

export const createItemSchema = z.object({
  name: z.string().min(1, "الاسم مطلوب").max(100, "100 حرف كحد أقصى"),
  description: z.string().optional(),
  installationInstructions: z.string().optional(),
  dailyPrice: money,
  replacementValue: money,
  deliveryInstallFee: money.optional(), // الافتراضي 0
  totalQuantity: qty,
  maintenanceQuantity: qty.optional(), // الافتراضي 0
  damagedQuantity: qty.optional(), // الافتراضي 0
});
export const updateItemSchema = createItemSchema.partial().extend({
  isActive: z.boolean().optional(),
});

export type CreateItemInput = z.infer<typeof createItemSchema>;
export type UpdateItemInput = z.infer<typeof updateItemSchema>;

export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
