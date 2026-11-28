import { api } from "@/services/api";

import type { ApiResponse } from "@/types/api.types";
import type {
  LoginCredentials,
  AuthTokens,
  RefreshTokenRequest,
} from "../types/auth.types";

export async function login(
  credentials: LoginCredentials
): Promise<AuthTokens> {
  const response = await api.post<ApiResponse<AuthTokens>>(
    "/auth/login",
    credentials
  );

  return response.data.data;
}

export async function refreshTokens(
  payload: RefreshTokenRequest
): Promise<AuthTokens> {
  const response = await api.post<ApiResponse<AuthTokens>>(
    "/auth/refresh",
    payload
  );

  return response.data.data;
}

export async function getProfile(
  accessToken: string
): Promise<unknown> {
  const response = await api.get<ApiResponse<unknown>>(
    "/auth/profile",
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  return response.data.data;
}

export async function logout(
  accessToken: string
): Promise<void> {
  await api.post("/auth/logout", undefined, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
}
