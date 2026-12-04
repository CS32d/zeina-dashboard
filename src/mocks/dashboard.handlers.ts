import { http, HttpResponse } from "msw";
import sample from "@/assets/dashboard/sample-decor.webp";

/**
 * In-memory API for packages, parts, occasions and users so the dashboard
 * pages work with `npm run dev:mock` and no backend.
 */

type Row = Record<string, unknown> & { id: number };

const PARTS = ["ستاند", "قوس معدني", "بالونات وورود", "طاولة ضيافة", "إضاءة LED", "ممشى ورد", "كرسي ملكي", "خلفية قماش"];

const items: Row[] = Array.from({ length: 14 }, (_, i) => ({
  id: i + 1,
  name: PARTS[i % PARTS.length],
  description: "قطعة ديكور بجودة عالية تناسب مختلف المناسبات",
  installationInstructions: "تعليمات التركيب",
  dailyPrice: 25 + i,
  replacementValue: 20 + i * 2,
  deliveryInstallFee: 10,
  totalQuantity: 15 + i,
  maintenanceQuantity: i % 3,
  damagedQuantity: i % 2,
  isActive: i !== 0,
  imageUrl: sample,
}));

const packages: Row[] = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1,
  name: i === 0 ? "الباقة الكلاسيكية" : "الباقة الذهبية",
  description: "تنسيق رومانسي أنيق يجمع بين درجات الوردي والعنابي مع لمسات ذهبية",
  installationInstructions: "تعليمات تركيب",
  dailyPrice: 1250,
  isActive: i !== 2,
  imageUrl: sample,
  images: [sample, sample, sample],
  items: [
    { itemId: 2, quantity: 1 },
    { itemId: 1, quantity: 1 },
  ],
}));

const eventTypes: Row[] = ["خطوبة", "زفاف", "اعياد ميلاد", "تخرج", "استقبال مولود", "ذكرى زواج", "حفل شركات", "عقد قران", "خطوبة", "تخرج"].map(
  (name, i) => ({ id: i + 1, name, isActive: i !== 1, createdAt: "2026-07-10T09:00:00Z" }),
);

const users: Row[] = Array.from({ length: 14 }, (_, i) => ({
  id: i + 10,
  name: "احمد احمد",
  email: "aaaaaa@gmail.com",
  phone: "096433233",
  role: i === 0 ? "EMPLOYEE" : "CUSTOMER",
  isActive: i !== 2,
  createdAt: "2026-07-10T09:00:00Z",
}));

function ok(data: unknown, meta?: unknown) {
  return HttpResponse.json({ success: true, data, ...(meta ? { meta } : {}) });
}

function list(rows: Row[], url: URL) {
  const page = Number(url.searchParams.get("page") ?? 1);
  const limit = Number(url.searchParams.get("limit") ?? 10);
  const search = (url.searchParams.get("search") ?? "").toLowerCase();
  const isActive = url.searchParams.get("isActive");

  const filtered = rows.filter((r) => {
    const text = `${r.name} ${r.email ?? ""}`.toLowerCase();
    return (!search || text.includes(search)) && (isActive === null || String(r.isActive) === isActive);
  });
  const totalPages = Math.max(1, Math.ceil(filtered.length / limit));
  return ok(filtered.slice((page - 1) * limit, page * limit), {
    total: filtered.length,
    page,
    limit,
    totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1,
  });
}

function crud(path: string, rows: Row[]) {
  return [
    http.get(`/api/${path}`, ({ request }) => list(rows, new URL(request.url))),
    http.get(`/api/${path}/:id`, ({ params }) => {
      const row = rows.find((r) => r.id === Number(params.id));
      return row ? ok(row) : HttpResponse.json({ success: false, message: "Not found" }, { status: 404 });
    }),
    http.post(`/api/${path}`, async ({ request }) => {
      const body = (await request.json()) as Record<string, unknown>;
      const row: Row = { id: Math.max(0, ...rows.map((r) => r.id)) + 1, isActive: true, createdAt: new Date().toISOString(), ...body };
      rows.unshift(row);
      return ok(row);
    }),
    http.patch(`/api/${path}/:id`, async ({ request, params }) => {
      const row = rows.find((r) => r.id === Number(params.id));
      if (!row) return HttpResponse.json({ success: false, message: "Not found" }, { status: 404 });
      Object.assign(row, (await request.json()) as Record<string, unknown>);
      return ok(row);
    }),
    http.post(`/api/${path}/:id/image`, ({ params }) => ok(rows.find((r) => r.id === Number(params.id)))),
  ];
}

export const dashboardHandlers = [
  ...crud("items", items),
  ...crud("packages", packages),
  ...crud("event-types", eventTypes),
  http.get("/api/users", ({ request }) => list(users, new URL(request.url))),
  http.get("/api/users/:id", ({ params }) => {
    const row = users.find((r) => r.id === Number(params.id));
    return row ? ok(row) : HttpResponse.json({ success: false, message: "Not found" }, { status: 404 });
  }),
  http.post("/api/users/employees", async ({ request }) => {
    const body = (await request.json()) as Record<string, unknown>;
    const row: Row = { id: Math.max(0, ...users.map((r) => r.id)) + 1, role: "EMPLOYEE", isActive: true, createdAt: new Date().toISOString(), ...body };
    users.unshift(row);
    return ok(row);
  }),
  http.patch("/api/users/:id/activate", ({ params }) => {
    const row = users.find((r) => r.id === Number(params.id));
    if (row) row.isActive = true;
    return ok(row);
  }),
  http.patch("/api/users/:id/deactivate", ({ params }) => {
    const row = users.find((r) => r.id === Number(params.id));
    if (row) row.isActive = false;
    return ok(row);
  }),

  // Bookings: real samples pasted from the live API (GET /bookings, GET /bookings/1).
  http.get("/api/bookings", () =>
    HttpResponse.json({
      success: true,
      data: [
        { id: 1, status: "PENDING", startDate: "2026-12-04", endDate: "2026-12-19", fulfillment: "DELIVERY", customer: { id: 8, name: "raed" }, eventType: { id: 1, name: "خفل خطوبة" }, rejectReason: null, total: "2880.00", createdAt: "2026-12-04T01:21:39.318Z" },
      ],
      meta: { total: 1, page: 1, limit: 10, totalPages: 1, hasNextPage: false, hasPreviousPage: false },
    }),
  ),
  http.get("/api/bookings/:id", ({ params }) =>
    HttpResponse.json({
      success: true,
      data: {
        id: Number(params.id), status: "PENDING", startDate: "2026-12-04", endDate: "2026-12-19", address: "Damascus, Mazzeh, Building 5", fulfillment: "DELIVERY",
        customer: { id: 8, name: "raed" }, eventType: { id: 1, name: "خفل خطوبة" }, rejectReason: null,
        pricing: { rentalTotal: "2400.00", serviceTotal: "30.00", insurancePercent: "20.00", insuranceAmount: "450.00", heldTotal: "2880.00", cancellationFee: "0.00", lateDays: 0, lateFee: "0.00" },
        items: [], packages: [{ packageId: 2, name: "باقة خطوبة تجريبية", dailyPrice: "150.00", items: [{ itemId: 1, name: "قوس معدني ذهبي", quantity: 1 }] }],
        inspections: [], reviewedAt: null, deliveredAt: null, returnedAt: null, cancelledAt: null, createdAt: "2026-12-04T01:21:39.318Z",
      },
    }),
  ),

  // Real sample from GET /dashboard/admin?from=2026-12-01&to=2026-12-31.
  http.get("/api/dashboard/admin", ({ request }) => {
    // Demo numbers for ranges that start before Nov 2026 (charts with data).
    if ((new URL(request.url).searchParams.get("from") ?? "") < "2026-11-01") {
      return HttpResponse.json({
        success: true,
        data: {
          range: { from: "2026-01-01", to: "2026-12-04" },
          revenue: { total: "3000.00", byType: { RENT_CHARGE: "2000.00", CANCEL_FEE: "300.00", LATE_FEE: "450.00", COMPENSATION: "250.00" } },
          bookingsByStatus: { PENDING: 15, ACCEPTED: 30, REJECTED: 25, CANCELLED: 30, IN_PROGRESS: 0, RETURNED: 0, COMPLETED: 5 },
          topItems: [
            { itemId: 1, name: "قوس معدني ذهبي", quantity: 50 },
            { itemId: 2, name: "بالونات وورود", quantity: 42 },
            { itemId: 3, name: "طاولة ضيافة", quantity: 31 },
          ],
          newCustomers: 24,
        },
      });
    }
    return HttpResponse.json({
      success: true,
      data: {
        range: { from: "2026-12-01", to: "2026-12-31" },
        revenue: { total: "0.00", byType: { RENT_CHARGE: "0.00", CANCEL_FEE: "0.00", LATE_FEE: "0.00", COMPENSATION: "0.00" } },
        bookingsByStatus: { PENDING: 0, ACCEPTED: 1, REJECTED: 0, CANCELLED: 0, IN_PROGRESS: 0, RETURNED: 0, COMPLETED: 0 },
        topItems: [{ itemId: 1, name: "قوس معدني ذهبي", quantity: 1 }],
        newCustomers: 5,
      },
    });
  }),

  // Employee dashboard sample, same shape as swagger/the service schema.
  http.get("/api/dashboard/employee", () =>
    HttpResponse.json({
      success: true,
      data: {
        date: "2026-12-04",
        pendingBookings: 24,
        deliveriesToday: 12,
        returnsToday: 3,
        lateReturns: 3,
        pendingVerifications: 8,
        lowStock: {
          threshold: 5,
          items: [
            { itemId: 1, name: "قوس معدني ذهبي", available: 2, usable: 1 },
            { itemId: 2, name: "بالونات وورود", available: 3, usable: 3 },
            { itemId: 3, name: "طاولة ضيافة", available: 1, usable: 0 },
            { itemId: 4, name: "كرسي ملكي", available: 4, usable: 4 },
          ],
        },
      },
    }),
  ),
];
