import axios from "axios";
import type { InternalAxiosRequestConfig } from "axios";
import { useAuthStore } from "@/features/auth/store/auth.store";
import type { AuthTokens } from "@/features/auth/types/auth.types";
import type { ApiResponse } from "@/types/api.types";

interface RetryConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
  _sessionVersion?: number;
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 10000,
  headers: {
    Accept: "application/json",
  },
});

let refreshFlight: {
  version: number;
  promise: Promise<string>;
} | null = null;

function isPublicAuthRequest(url?: string): boolean {
  return /\/auth\/(login|register|refresh)\/?$/.test(
    (url ?? "").split("?")[0]
  );
}

function renewAccessToken(version: number): Promise<string> {
  if (refreshFlight?.version === version) {
    return refreshFlight.promise;
  }

  const promise = (async () => {
    try {
      const { refreshToken, sessionVersion } =
        useAuthStore.getState();

      if (!refreshToken || sessionVersion !== version) {
        throw new Error("No active session");
      }

      const response = await api.post<ApiResponse<AuthTokens>>(
        "/auth/refresh",
        { refresh_token: refreshToken }
      );

      const tokens = response.data.data;

      if (
        typeof tokens?.access_token !== "string" ||
        typeof tokens?.refresh_token !== "string" ||
        !tokens.access_token ||
        !tokens.refresh_token
      ) {
        throw new Error("Invalid token response");
      }

      if (useAuthStore.getState().sessionVersion !== version) {
        throw new Error("Session changed");
      }

      useAuthStore.getState().setTokens(tokens);

      return tokens.access_token;
    } catch (error) {
      if (useAuthStore.getState().sessionVersion === version) {
        useAuthStore.getState().clearSession();
      }

      throw error;
    } finally {
      if (refreshFlight?.version === version) {
        refreshFlight = null;
      }
    }
  })();

  refreshFlight = { version, promise };

  return promise;
}

api.interceptors.request.use((config: RetryConfig) => {
  if (isPublicAuthRequest(config.url)) {
    return config;
  }

  const { accessToken, sessionVersion } =
    useAuthStore.getState();

  if (accessToken) {
    if (!config.headers.has("Authorization")) {
      config.headers.set(
        "Authorization",
        `Bearer ${accessToken}`
      );
    }

    if (
      config.headers.get("Authorization") ===
      `Bearer ${accessToken}`
    ) {
      config._sessionVersion = sessionVersion;
    }
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,

  async (error: unknown) => {
    if (!axios.isAxiosError(error)) {
      throw error;
    }

    const originalRequest = error.config as
      | RetryConfig
      | undefined;

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      isPublicAuthRequest(originalRequest.url)
    ) {
      throw error;
    }

    const state = useAuthStore.getState();

    if (
      !state.refreshToken ||
      originalRequest._sessionVersion !== state.sessionVersion
    ) {
      throw error;
    }

    originalRequest._retry = true;

    const sentAuthorization =
      originalRequest.headers.get("Authorization");

    const token =
      state.accessToken &&
      sentAuthorization !== `Bearer ${state.accessToken}`
        ? state.accessToken
        : await renewAccessToken(state.sessionVersion);

    if (
      useAuthStore.getState().sessionVersion !==
      state.sessionVersion
    ) {
      throw error;
    }

    originalRequest.headers.set(
      "Authorization",
      `Bearer ${token}`
    );

    return api.request(originalRequest);
  }
);
