import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { verificationService } from "@/services/verification.service";
import type { VerificationImageSide, VerificationStatus } from "@/services/verification.service";
import { ALL_STATUSES } from "@/features/verification/verificationStatus";
import type { VerificationTab } from "@/features/verification/verificationStatus";

const isMock = import.meta.env.DEV && import.meta.env.MODE === "mock";

const baseSchema = z.object({
  id: z.number().int().positive(),
  status: z.enum(["PENDING", "APPROVED", "REJECTED"]),
  rejectReason: z.string().nullable(),
  createdAt: z.string().nullable().optional(),
});

const requestsSchema = z.array(
  baseSchema.extend({
    userId: z.number().int().positive(),
    user: z.object({
      id: z.number().int().positive(),
      name: z.string(),
      email: z.string(),
      phone: z.string().nullable(),
    }),
    createdAt: z.string(),
  }),
);

const mockRequestsSchema = z.array(
  baseSchema.extend({
    user: z.object({
      name: z.string(),
      email: z.string(),
      phone: z.string().nullable().optional(),
    }),
  }),
);

export interface VerificationRecord {
  id: number;
  status: VerificationStatus;
  rejectReason: string | null;
  createdAt?: string | null;
  user: { name: string; email: string; phone?: string | null };
}

const MAX_PAGES = 20;

/** Reads every page the API reports (meta.hasNextPage); a single page when no meta is sent. */
async function fetchStatus(status: VerificationStatus, signal?: AbortSignal) {
  const all: VerificationRecord[] = [];

  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const response = await verificationService.list(status, signal, page);
    if (!response.success) throw new Error("Invalid response");

    const records: VerificationRecord[] = isMock
      ? mockRequestsSchema.parse(response.data)
      : requestsSchema.parse(response.data);

    if (records.some((record) => record.status !== status)) {
      throw new Error("Unexpected verification status");
    }

    all.push(...records);
    // The live API sends only page/limit/total/totalPages here (no hasNextPage).
    const meta = response.meta as Partial<{ hasNextPage: boolean; page: number; totalPages: number }> | undefined;
    const more = meta?.hasNextPage ?? (typeof meta?.totalPages === "number" && (meta.page ?? page) < meta.totalPages);
    if (!more) break;
  }

  return all;
}

/** Requests for one status, or all three merged (newest first) for the "الكل" tab. */
export function useVerifications(tab: VerificationTab, sessionVersion: number) {
  return useQuery({
    queryKey: ["verification", sessionVersion, tab],
    queryFn: async ({ signal }) => {
      const statuses = tab === "ALL" ? ALL_STATUSES : [tab];
      const lists = await Promise.all(statuses.map((status) => fetchStatus(status, signal)));
      return lists.flat().sort((a, b) => b.id - a.id);
    },
    retry: false,
    gcTime: 0,
    staleTime: 0,
  });
}

export function useVerificationImage(id: number, side: VerificationImageSide, sessionVersion: number) {
  return useQuery({
    queryKey: ["verification-image", sessionVersion, id, side],
    queryFn: ({ signal }) => verificationService.getImage(id, side, signal),
    retry: false,
    gcTime: 0,
    staleTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
}
