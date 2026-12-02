import { api } from "./api";
import { unwrap } from "./unwrap";
import type { ApiResponse } from "@/types/api.types";

export type VerificationStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED";

export const verificationService = {
  list(
    status: VerificationStatus = "PENDING",
    signal?: AbortSignal,
  ) {
    return unwrap(
      api.get<ApiResponse<unknown>>("/verification", {
        params: { status },
        signal,
      }),
    );
  },

  async getImage(id: number, signal?: AbortSignal) {
    const response = await api.get<Blob>(
      `/verification/${id}/image`,
      {
        responseType: "blob",
        timeout: 60_000,
        headers: {
          Accept: "image/jpeg, image/png, image/webp",
        },
        signal,
      },
    );

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(response.data.type)) {
      throw new Error("Invalid verification image");
    }

    return response.data;
  },

  approve(id: number) {
    return unwrap(
      api.patch<ApiResponse<unknown>>(
        `/verification/${id}/approve`,
      ),
    );
  },

  reject(id: number, reason: string) {
    const value = reason.trim();

    if (!value) {
      throw new Error("Rejection reason is required");
    }

    return unwrap(
      api.patch<ApiResponse<unknown>>(
        `/verification/${id}/reject`,
        { reason: value },
      ),
    );
  },
};
