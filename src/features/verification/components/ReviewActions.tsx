import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { CheckCircle, XCircle } from "lucide-react";

import { useAuthStore } from "@/stores/auth.store";
import { verificationService } from "@/services/verification.service";

type Decision =
  | { action: "approve" }
  | { action: "reject"; reason: string };

interface Props {
  id: number;
  sessionVersion: number;
  onReviewed: (message: string) => void;
}

export function ReviewActions({
  id,
  sessionVersion,
  onReviewed,
}: Props) {
  const [reason, setReason] = useState("");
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
          (!import.meta.env.DEV ||
            !state.user.email.endsWith("@example.test"))) ||
        (import.meta.env.MODE !== "mock" &&
          state.user.email.endsWith("@example.test"))
      ) {
        throw new Error("Authorized staff session required");
      }

      const response = decision.action === "approve"
        ? await verificationService.approve(id)
        : await verificationService.reject(id, decision.reason);

      if (!response.success) {
        throw new Error("Review failed");
      }
    },

    onSuccess: (_, decision) => {
      if (
        useAuthStore.getState().sessionVersion !== sessionVersion
      ) return;

      onReviewed(
        decision.action === "approve"
          ? `تم قبول الطلب #${id} بنجاح`
          : `تم رفض الطلب #${id} بنجاح`,
      );
    },

    onSettled: async () => {
      if (
        useAuthStore.getState().sessionVersion === sessionVersion
      ) {
        await queryClient.invalidateQueries({
          queryKey: ["verification", sessionVersion],
        });
      }
    },
  });

  const approve = () => {
    if (mutation.isPending) return;

    if (
      window.confirm(
        `هل تأكدت من صحة الوثيقة وتريد قبول الطلب #${id}؟`
      )
    ) {
      mutation.mutate({ action: "approve" });
    }
  };

  const reject = () => {
    if (mutation.isPending || !reason.trim()) return;

    if (
      window.confirm(
        `هل أنت متأكد من رفض الطلب #${id} وإرسال سبب الرفض للعميل؟`
      )
    ) {
      mutation.mutate({
        action: "reject",
        reason: reason.trim(),
      });
    }
  };

  return (
    <div className="mt-6 flex flex-col gap-4 border-t pt-5">
      <h3 className="font-bold text-[#702D43]">
        اتخاذ قرار المراجعة
      </h3>

      <button
        type="button"
        disabled={mutation.isPending}
        onClick={approve}
        className="flex items-center justify-center gap-2 rounded-lg bg-green-700 px-5 py-3 font-semibold text-white hover:bg-green-800 disabled:opacity-50"
      >
        <CheckCircle size={20} />
        قبول الهوية
      </button>

      <label htmlFor={`reason-${id}`} className="font-semibold">
        سبب الرفض
      </label>

      <textarea
        id={`reason-${id}`}
        value={reason}
        disabled={mutation.isPending}
        onChange={(event) => setReason(event.target.value)}
        placeholder="اكتب سبب رفض الوثيقة..."
        rows={3}
        className="rounded-lg border p-3 outline-none focus:border-[#702D43]"
      />

      <button
        type="button"
        onClick={reject}
        disabled={mutation.isPending || !reason.trim()}
        className="flex items-center justify-center gap-2 rounded-lg border border-red-700 px-5 py-3 font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
      >
        <XCircle size={20} />
        رفض الهوية
      </button>

      {mutation.isPending && (
        <p role="status">جاري حفظ القرار...</p>
      )}

      {mutation.isError && (
        <p role="alert" className="text-red-700">
          {isAxiosError(mutation.error) &&
          mutation.error.response?.status === 409
            ? "تمت مراجعة هذا الطلب مسبقاً."
            : "تعذر تأكيد القرار. تحقق من حالة الطلب."}
        </p>
      )}
    </div>
  );
}
