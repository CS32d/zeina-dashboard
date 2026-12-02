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

let session: {
  user: MockUser;
  tokens: AuthTokens;
} | null = null;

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
    user: {
      id: 101,
      name: "Demo Customer A",
      email: "demo-a@example.test",
    },
  },
  {
    id: 102,
    status: "PENDING",
    rejectReason: null,
    user: {
      id: 102,
      name: "Demo Customer B",
      email: "demo-b@example.test",
    },
  },
  {
    id: 103,
    status: "APPROVED",
    rejectReason: null,
    user: {
      id: 103,
      name: "Demo Customer C",
      email: "demo-c@example.test",
    },
  },
  {
    id: 104,
    status: "REJECTED",
    rejectReason: "Test document is not valid",
    user: {
      id: 104,
      name: "Demo Customer D",
      email: "demo-d@example.test",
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

async function createTestImage(id: number) {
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
  ctx.fillText("TEST DOCUMENT", 500, 240);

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
    "/api/verification/:id/image",
    async ({ request, params }) => {
      const denied = checkStaff(request);
      if (denied) return denied;

      const record = mockVerifications.find(
        (item) => item.id === Number(params.id),
      );

      if (!record) {
        return verificationError(404, "Request not found");
      }

      return new HttpResponse(
        await createTestImage(record.id),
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

    session = {
      user,
      tokens: createTokens(),
    };

    return HttpResponse.json({
      success: true,
      data: session.tokens,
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

    session.tokens = createTokens();

    return HttpResponse.json({
      success: true,
      data: session.tokens,
    });
  }),

  http.post("/api/auth/logout", ({ request }) => {
    if (!isAuthorized(request)) {
      return unauthorized();
    }

    session = null;

    return HttpResponse.json({
      success: true,
      data: null,
    });
  }),
];
