import { useMutation, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";

import { useAuthStore } from "@/stores/auth.store";
import { verificationService } from "@/services/verification.service";

type Decision = { action: "approve" } | { action: "reject"; reason: string };

interface Options {
  id: number;
  sessionVersion: number;
  onReviewed: (message: string) => void;
}

/**
 * Approve / reject mutation for one verification request.
 * Keeps the staff-session and mock-mode guards from the original component;
 * the buttons themselves now live in the review and reject modals.
 */
export function useReviewDecision({ id, sessionVersion, onReviewed }: Options) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    retry: false,
    gcTime: 0,

    mutationFn: async (decision: Decision) => {
      const state = useAuthStore.getState();

      if (
        state.sessionVersion !== sessionVersion ||
        !state.isAuthenticated ||
        !state.user ||
        !["ADMIN", "EMPLOYEE"].includes(state.user.role) ||
        (import.meta.env.MODE === "mock" &&
          (!import.meta.env.DEV || !state.user.email.endsWith("@example.test"))) ||
        (import.meta.env.MODE !== "mock" && state.user.email.endsWith("@example.test"))
      ) {
        throw new Error("Authorized staff session required");
      }

      const response =
        decision.action === "approve"
          ? await verificationService.approve(id)
          : await verificationService.reject(id, decision.reason);

      if (!response.success) throw new Error("Review failed");
    },

    onSuccess: (_, decision) => {
      if (useAuthStore.getState().sessionVersion !== sessionVersion) return;
      onReviewed(
        decision.action === "approve" ? `تم قبول الطلب #${id} بنجاح` : `تم رفض الطلب #${id} بنجاح`,
      );
    },

    onSettled: async () => {
      if (useAuthStore.getState().sessionVersion === sessionVersion) {
        await queryClient.invalidateQueries({ queryKey: ["verification", sessionVersion] });
      }
    },
  });

  const errorMessage = mutation.isError
    ? isAxiosError(mutation.error) && mutation.error.response?.status === 409
      ? "تمت مراجعة هذا الطلب مسبقاً."
      : isAxiosError(mutation.error) && mutation.error.response?.status === 400
        ? "سبب الرفض غير صالح أو قصير جداً."
        : "تعذر تأكيد القرار. تحقق من حالة الطلب."
    : "";

  return {
    isPending: mutation.isPending,
    errorMessage,
    approve: () => mutation.mutate({ action: "approve" }),
    reject: (reason: string) => mutation.mutate({ action: "reject", reason }),
  };
}
