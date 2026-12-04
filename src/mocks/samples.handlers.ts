import { http, HttpResponse } from "msw";

/** Dev-mock only. Real samples pasted from the live API plus a few auth endpoints. */
const item = {
  id: 1, name: "Crystal Centerpiece", description: null, installationInstructions: null,
  dailyPrice: "25.5", replacementValue: "20", deliveryInstallFee: "0",
  totalQuantity: 10, maintenanceQuantity: 0, damagedQuantity: 0, isActive: true, imageUrl: null,
};
const items = [
  item,
  { ...item, id: 2, name: "قوس معدني ذهبي", dailyPrice: "99", totalQuantity: 4, maintenanceQuantity: 1, damagedQuantity: 3 },
  { ...item, id: 3, name: "Velvet Chair", totalQuantity: 6, maintenanceQuantity: 2, damagedQuantity: 1, isActive: false },
];
let sessions = [
  { id: 11, deviceType: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0", ipAddress: "::ffff:127.0.0.1", loginTime: "2026-12-04T10:00:00.000Z", isCurrent: true },
  { id: 12, deviceType: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari", ipAddress: "10.0.0.7", loginTime: "2026-12-03T08:30:00.000Z", isCurrent: false },
  { id: 13, deviceType: null, ipAddress: null, loginTime: "2026-12-02T08:30:00.000Z", isCurrent: false },
];

export const sampleHandlers = [
  http.get("/api/items", () =>
    HttpResponse.json({
      success: true,
      data: items,
      meta: { total: items.length, page: 1, limit: 10, totalPages: 1, hasNextPage: false, hasPreviousPage: false },
    }),
  ),
  http.get("/api/auth/sessions", () => HttpResponse.json({ success: true, data: sessions })),
  http.delete("/api/auth/sessions/:id", ({ params }) => {
    sessions = sessions.filter((s) => s.id !== Number(params.id));
    return HttpResponse.json({ success: true, data: { message: "ok" } });
  }),
  http.post("/api/auth/logout-others", () => {
    const revoked = sessions.filter((s) => !s.isCurrent).length;
    sessions = sessions.filter((s) => s.isCurrent);
    return HttpResponse.json({ success: true, data: { message: "ok", revokedSessions: revoked } });
  }),
];
