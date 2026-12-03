import type { VerificationRecord } from "@/hooks/useVerifications";
import VerificationStatusBadge from "./VerificationStatusBadge";

/** "اسم المستخدم: X   الحالة: badge" row shared by both modals. */
export default function RequestSummary({ record }: { record: VerificationRecord }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-sm">
      <p className="flex items-center gap-2">
        <span className="font-display font-bold">اسم المستخدم:</span>
        <span>{record.user.name}</span>
      </p>
      <p className="flex items-center gap-2">
        <span className="font-display font-bold">الحالة:</span>
        <VerificationStatusBadge status={record.status} />
      </p>
    </div>
  );
}
