import { http, HttpResponse } from "msw";

import type {
  AuthTokens,
  LoginCredentials,
  RefreshTokenRequest,
} from "@/features/auth/types/auth.types";

const users = [
  {
    id: 1,
    name: "Zeina Admin",
    email: "admin@example.test",
    role: "ADMIN",
    isActive: true,
  },
  {
    id: 2,
    name: "Zeina Employee",
    email: "employee@example.test",
    role: "EMPLOYEE",
    isActive: true,
  },
  {
    id: 3,
    name: "Zeina Customer",
    email: "customer@example.test",
    role: "CUSTOMER",
    isActive: true,
  },
] as const;

type MockUser = (typeof users)[number];

type MockSession = {
  user: MockUser;
  tokens: AuthTokens;
};

const MOCK_SESSION_KEY = "zeina.mock.session";

// Mock server state is lost on reload; keep it in sessionStorage so refresh-token
// restore can be tested the same way as with the real backend.
function loadMockSession(): MockSession | null {
  try {
    const raw = window.sessionStorage.getItem(MOCK_SESSION_KEY);
    return raw ? (JSON.parse(raw) as MockSession) : null;
  } catch {
    return null;
  }
}

function saveMockSession(next: MockSession | null) {
  session = next;
  try {
    if (next) window.sessionStorage.setItem(MOCK_SESSION_KEY, JSON.stringify(next));
    else window.sessionStorage.removeItem(MOCK_SESSION_KEY);
  } catch {
    /* ignore */
  }
}

let session: MockSession | null = loadMockSession();

function createTokens(): AuthTokens {
  return {
    access_token: crypto.randomUUID(),
    refresh_token: crypto.randomUUID(),
  };
}

function unauthorized(message = "Unauthorized") {
  return HttpResponse.json(
    {
      success: false,
      statusCode: 401,
      message,
    },
    { status: 401 }
  );
}

function isAuthorized(request: Request) {
  return (
    session !== null &&
    request.headers.get("Authorization") ===
      `Bearer ${session.tokens.access_token}`
  );
}


type MockVerificationStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED";

interface MockVerification {
  id: number;
  status: MockVerificationStatus;
  rejectReason: string | null;
  createdAt: string;
  user: {
    id: number;
    name: string;
    email: string;
  };
}

const mockVerifications: MockVerification[] = [
  {
    id: 101,
    status: "PENDING",
    rejectReason: null,
    createdAt: "2026-10-10T09:00:00.000Z",
    user: {
      id: 101,
      name: "احمد احمد",
      email: "demo-101@example.test",
    },
  },
  {
    id: 102,
    status: "APPROVED",
    rejectReason: null,
    createdAt: "2026-10-11T09:00:00.000Z",
    user: {
      id: 102,
      name: "سارة خالد",
      email: "demo-102@example.test",
    },
  },
  {
    id: 103,
    status: "REJECTED",
    rejectReason: "الصورة غير واضحة",
    createdAt: "2026-10-12T09:00:00.000Z",
    user: {
      id: 103,
      name: "محمد علي",
      email: "demo-103@example.test",
    },
  },
  {
    id: 104,
    status: "APPROVED",
    rejectReason: null,
    createdAt: "2026-10-13T09:00:00.000Z",
    user: {
      id: 104,
      name: "ليلى حسن",
      email: "demo-104@example.test",
    },
  },
  {
    id: 105,
    status: "PENDING",
    rejectReason: null,
    createdAt: "2026-10-14T09:00:00.000Z",
    user: {
      id: 105,
      name: "يوسف عمر",
      email: "demo-105@example.test",
    },
  },
  {
    id: 106,
    status: "APPROVED",
    rejectReason: null,
    createdAt: "2026-10-15T09:00:00.000Z",
    user: {
      id: 106,
      name: "نور الهدى",
      email: "demo-106@example.test",
    },
  },
  {
    id: 107,
    status: "PENDING",
    rejectReason: null,
    createdAt: "2026-10-16T09:00:00.000Z",
    user: {
      id: 107,
      name: "عمر سعيد",
      email: "demo-107@example.test",
    },
  },
  {
    id: 108,
    status: "REJECTED",
    rejectReason: "الصورة غير واضحة",
    createdAt: "2026-10-17T09:00:00.000Z",
    user: {
      id: 108,
      name: "ريم ناصر",
      email: "demo-108@example.test",
    },
  },
  {
    id: 109,
    status: "APPROVED",
    rejectReason: null,
    createdAt: "2026-10-18T09:00:00.000Z",
    user: {
      id: 109,
      name: "خالد وليد",
      email: "demo-109@example.test",
    },
  },
  {
    id: 110,
    status: "PENDING",
    rejectReason: null,
    createdAt: "2026-10-19T09:00:00.000Z",
    user: {
      id: 110,
      name: "هدى كمال",
      email: "demo-110@example.test",
    },
  },
  {
    id: 111,
    status: "APPROVED",
    rejectReason: null,
    createdAt: "2026-10-20T09:00:00.000Z",
    user: {
      id: 111,
      name: "طارق منصور",
      email: "demo-111@example.test",
    },
  },
  {
    id: 112,
    status: "PENDING",
    rejectReason: null,
    createdAt: "2026-10-21T09:00:00.000Z",
    user: {
      id: 112,
      name: "دانة فراس",
      email: "demo-112@example.test",
    },
  },
];

function verificationError(
  status: number,
  message: string,
) {
  return HttpResponse.json(
    { success: false, statusCode: status, message },
    { status },
  );
}

function checkStaff(request: Request) {
  if (import.meta.env.MODE !== "mock") {
    return verificationError(403, "Mock mode required");
  }

  if (!isAuthorized(request)) {
    return unauthorized();
  }

  if (
    session?.user.role !== "ADMIN" &&
    session?.user.role !== "EMPLOYEE"
  ) {
    return verificationError(403, "Staff only");
  }

  return null;
}

async function createTestImage(id: number, side: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 1000;
  canvas.height = 600;

  const ctx = canvas.getContext("2d");

  if (!ctx) throw new Error("Canvas unavailable");

  ctx.fillStyle = "#FAF7F2";
  ctx.fillRect(0, 0, 1000, 600);

  ctx.strokeStyle = "#702D43";
  ctx.lineWidth = 8;
  ctx.strokeRect(20, 20, 960, 560);

  ctx.textAlign = "center";
  ctx.fillStyle = "#702D43";
  ctx.font = "bold 56px sans-serif";
  ctx.fillText("EVENT BOX", 500, 130);

  ctx.font = "bold 42px sans-serif";
  ctx.fillText(side === "back" ? "TEST DOCUMENT (BACK)" : "TEST DOCUMENT (FRONT)", 500, 240);

  ctx.font = "30px sans-serif";
  ctx.fillText("Request #" + id, 500, 330);
  ctx.fillText("NOT A REAL ID", 500, 430);

  const blob = await new Promise<Blob>(
    (resolve, reject) => {
      canvas.toBlob(
        (value) => value
          ? resolve(value)
          : reject(new Error("Image generation failed")),
        "image/png",
      );
    },
  );

  return blob.arrayBuffer();
}

export const handlers = [

  http.get("/api/verification", ({ request }) => {
    const denied = checkStaff(request);
    if (denied) return denied;

    const url = new URL(request.url);
    const status =
      url.searchParams.get("status") ?? "PENDING";

    const records = mockVerifications.filter(
      (record) => record.status === status,
    );

    return HttpResponse.json({
      success: true,
      data: records,
      meta: {
        total: records.length,
        page: 1,
        limit: 20,
        totalPages: Math.ceil(records.length / 20),
        hasNextPage: false,
        hasPreviousPage: false,
      },
    });
  }),

  http.get(
    "/api/verification/:id/image/:side",
    async ({ request, params }) => {
      const denied = checkStaff(request);
      if (denied) return denied;

      const record = mockVerifications.find(
        (item) => item.id === Number(params.id),
      );

      if (!record) {
        return verificationError(404, "Request not found");
      }

      if (params.side !== "front" && params.side !== "back") {
        return verificationError(400, "side must be front or back");
      }

      return new HttpResponse(
        await createTestImage(record.id, String(params.side)),
        {
          headers: {
            "Content-Type": "image/png",
            "Cache-Control": "private, no-store",
          },
        },
      );
    },
  ),

  http.patch(
    "/api/verification/:id/approve",
    ({ request, params }) => {
      const denied = checkStaff(request);
      if (denied) return denied;

      const record = mockVerifications.find(
        (item) => item.id === Number(params.id),
      );

      if (!record) {
        return verificationError(404, "Request not found");
      }

      if (record.status !== "PENDING") {
        return verificationError(409, "Already reviewed");
      }

      record.status = "APPROVED";
      record.rejectReason = null;

      return HttpResponse.json({
        success: true,
        data: record,
      });
    },
  ),

  http.patch(
    "/api/verification/:id/reject",
    async ({ request, params }) => {
      const denied = checkStaff(request);
      if (denied) return denied;

      const record = mockVerifications.find(
        (item) => item.id === Number(params.id),
      );

      if (!record) {
        return verificationError(404, "Request not found");
      }

      if (record.status !== "PENDING") {
        return verificationError(409, "Already reviewed");
      }

      const body = await request.json().catch(() => null);

      const reason =
        body &&
        typeof body === "object" &&
        "reason" in body &&
        typeof body.reason === "string"
          ? body.reason.trim()
          : "";

      if (!reason) {
        return verificationError(400, "Reason is required");
      }

      record.status = "REJECTED";
      record.rejectReason = reason;

      return HttpResponse.json({
        success: true,
        data: record,
      });
    },
  ),

  http.post("/api/auth/login", async ({ request }) => {
    const body = (await request.json()) as LoginCredentials;

    const user = users.find(
      (item) => item.email === body.email
    );

    if (!user || body.password !== "ZeinaMock123!") {
      return unauthorized("Invalid credentials");
    }

    const tokens = createTokens();
    saveMockSession({ user, tokens });

    return HttpResponse.json({
      success: true,
      data: tokens,
    });
  }),

  http.get("/api/auth/profile", ({ request }) => {
    if (!session || !isAuthorized(request)) {
      return unauthorized();
    }

    return HttpResponse.json({
      success: true,
      data: session.user,
    });
  }),

  http.post("/api/auth/refresh", async ({ request }) => {
    const body = (await request.json()) as RefreshTokenRequest;

    if (
      !session ||
      body.refresh_token !== session.tokens.refresh_token
    ) {
      return unauthorized("Invalid refresh token");
    }

    // Like the real backend: each refresh token works once.
    const tokens = createTokens();
    saveMockSession({ ...session, tokens });

    return HttpResponse.json({
      success: true,
      data: tokens,
    });
  }),

  http.post("/api/auth/logout", ({ request }) => {
    if (!isAuthorized(request)) {
      return unauthorized();
    }

    saveMockSession(null);

    return HttpResponse.json({
      success: true,
      data: null,
    });
  }),
];
