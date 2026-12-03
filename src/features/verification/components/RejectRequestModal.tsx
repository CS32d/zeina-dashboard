import { useState } from "react";
import { Button, Field, Input, Modal } from "@/components/ui";
import type { VerificationRecord } from "@/hooks/useVerifications";
import { useReviewDecision } from "./ReviewActions";
import IdentityImagePanel from "./IdentityImagePanel";
import RequestSummary from "./RequestSummary";

interface Props {
  record: VerificationRecord;
  sessionVersion: number;
  onClose: () => void;
  onReviewed: (message: string) => void;
}

/** "رفض طلب توثيق هوية": reason field, document, تأكيد الرفض / إلغاء. */
export default function RejectRequestModal({ record, sessionVersion, onClose, onReviewed }: Props) {
  const [reason, setReason] = useState("");
  const decision = useReviewDecision({ id: record.id, sessionVersion, onReviewed });
  const canSubmit = reason.trim().length > 0 && !decision.isPending;

  function confirmReject() {
    if (!canSubmit) return;
    if (window.confirm(`هل أنت متأكد من رفض الطلب #${record.id} وإرسال سبب الرفض للعميل؟`)) {
      decision.reject(reason.trim());
    }
  }

  return (
    <Modal open onClose={onClose} label="رفض طلب توثيق هوية" locked={decision.isPending}>
      <form
        className="flex flex-col gap-6"
        onSubmit={(event) => {
          event.preventDefault();
          confirmReject();
        }}
      >
        <h2 className="text-center font-display text-4xl font-bold">رفض طلب توثيق هوية</h2>
        <RequestSummary record={record} />

        <Field label="سبب الرفض" htmlFor="reject-reason">
          <Input
            id="reject-reason"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="ادخل سبب الرفض"
            maxLength={500}
            autoFocus
            className="border-brand"
          />
        </Field>

        <IdentityImagePanel id={record.id} side="front" sessionVersion={sessionVersion} />
        <IdentityImagePanel id={record.id} side="back" sessionVersion={sessionVersion} />

        {decision.errorMessage && (
          <p role="alert" className="text-center text-sm text-danger">
            {decision.errorMessage}
          </p>
        )}

        <div className="grid grid-cols-2 gap-4">
          <Button type="submit" disabled={!canSubmit} loading={decision.isPending}>
            تأكيد الرفض
          </Button>
          <Button variant="secondary" onClick={onClose} disabled={decision.isPending}>
            إلغاء
          </Button>
        </div>
      </form>
    </Modal>
  );
}
