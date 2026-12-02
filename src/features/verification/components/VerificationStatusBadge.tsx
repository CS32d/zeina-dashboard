import { cn } from "@/utils/cn";
import type { VerificationStatus } from "@/services/verification.service";
import { STATUS_LABELS } from "../verificationStatus";

const tone: Record<VerificationStatus, string> = {
  PENDING: "bg-[#a8877e]",
  APPROVED: "bg-success",
  REJECTED: "bg-rose",
};

/** Taupe "قيد المراجعة", green "مقبولة", pink "مرفوضة" pill. */
export default function VerificationStatusBadge({
  status,
  className,
}: {
  status: VerificationStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex min-w-20 items-center justify-center rounded px-3 py-0.5 text-xs font-bold text-white",
        tone[status],
        className,
      )}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
