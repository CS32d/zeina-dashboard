import { Modal } from "@/components/ui";
import { Button } from "@/components/ui";
import type { VerificationRecord } from "@/hooks/useVerifications";
import { useReviewDecision } from "./ReviewActions";
import IdentityImagePanel from "./IdentityImagePanel";
import RequestSummary from "./RequestSummary";

interface Props {
  record: VerificationRecord;
  sessionVersion: number;
  onClose: () => void;
  /** Opens the reject modal (reason is collected there). */
  onReject: () => void;
  onReviewed: (message: string) => void;
}

/** "مراجعة طلب توثيق هوية": document, then قبول التوثيق / رفض التوثيق. */
export default function ReviewRequestModal({ record, sessionVersion, onClose, onReject, onReviewed }: Props) {
  const decision = useReviewDecision({ id: record.id, sessionVersion, onReviewed });
  const pending = record.status === "PENDING";

  function approve() {
    if (decision.isPending) return;
    if (window.confirm(`هل تأكدت من صحة الوثيقة وتريد قبول الطلب #${record.id}؟`)) decision.approve();
  }

  return (
    <Modal open onClose={onClose} label="مراجعة طلب توثيق هوية" locked={decision.isPending}>
      <div className="flex flex-col gap-6">
        <h2 className="text-center font-display text-4xl font-bold">مراجعة طلب توثيق هوية</h2>
        <RequestSummary record={record} />

        {record.rejectReason && (
          <p className="rounded-xl bg-danger-soft p-3 text-center text-sm text-danger">
            سبب الرفض: {record.rejectReason}
          </p>
        )}

        <IdentityImagePanel id={record.id} side="front" sessionVersion={sessionVersion} />
        <IdentityImagePanel id={record.id} side="back" sessionVersion={sessionVersion} />

        {decision.errorMessage && (
          <p role="alert" className="text-center text-sm text-danger">
            {decision.errorMessage}
          </p>
        )}

        <div className="grid grid-cols-2 gap-4">
          {pending ? (
            <>
              <Button onClick={approve} loading={decision.isPending}>
                قبول التوثيق
              </Button>
              <Button variant="secondary" onClick={onReject} disabled={decision.isPending}>
                رفض التوثيق
              </Button>
            </>
          ) : (
            <Button variant="secondary" onClick={onClose} className="col-span-2">
              إغلاق
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}
