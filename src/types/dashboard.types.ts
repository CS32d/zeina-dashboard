import { z } from "zod";

const count = z.number().int().nonnegative();

const money = z.string().refine(
  (v) => v.trim() !== "" && Number.isFinite(Number(v)),
  "Invalid money value"
);

export interface DashboardRange {
  from: string;
  to: string;
}

export const adminDashboardSchema = z.object({
  success: z.literal(true),
  data: z.object({
    range: z.object({
      from: z.string(),
      to: z.string(),
    }),
    revenue: z.object({
      total: money,
      byType: z.record(z.string(), money),
    }),
    bookingsByStatus: z.record(z.string(), count),
    topItems: z.array(z.object({
      itemId: z.number().int(),
      name: z.string(),
      quantity: count,
    })),
    newCustomers: count,
  }),
});

export type AdminDashboard =
  z.infer<typeof adminDashboardSchema>["data"];
