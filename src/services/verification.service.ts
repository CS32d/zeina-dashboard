import { api } from "./api";
import { unwrap } from "./unwrap";
import type { ApiResponse } from "@/types/api.types";

export type VerificationStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED";

export type VerificationImageSide = "front" | "back";

export const verificationService = {
  list(
    status: VerificationStatus = "PENDING",
    signal?: AbortSignal,
    page = 1,
  ) {
    return unwrap(
      api.get<ApiResponse<unknown>>("/verification", {
        params: page > 1 ? { status, page } : { status },
        signal,
      }),
    );
  },

  async getImage(id: number, side: VerificationImageSide, signal?: AbortSignal) {
    const response = await api.get<Blob>(
      `/verification/${id}/image/${side}`,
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
