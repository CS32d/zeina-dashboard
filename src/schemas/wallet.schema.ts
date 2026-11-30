import { z } from "zod";

export const topupSchema = z.object({
  amount: z
    .number()
    .min(1, "الحد الأدنى 1")
    .max(10000, "الحد الأقصى 10000")
    .refine((n) => Math.round(n * 100) === n * 100, "خانتان عشريتان كحد أقصى"),
});
export type TopupInput = z.infer<typeof topupSchema>;
