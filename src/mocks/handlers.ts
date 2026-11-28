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

export const handlers = [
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
