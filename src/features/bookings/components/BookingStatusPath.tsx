import { Check } from "lucide-react";

import type { BookingDetails, BookingStatus } from "@/types/bookings.types";
import { cn } from "@/utils/cn";
import { formatDate } from "@/utils/format";
import { BOOKING_STATUS_COLORS, BOOKING_STATUS_LABELS } from "../bookingStatus";

type StepState = "done" | "current" | "next";

interface Step {
  key: string;
  status: BookingStatus;
  label: string;
  date: string | null;
  state: StepState;
}

/** The main lifecycle, in order. COMPLETED has no timestamp on the API, so its date stays empty. */
const MAIN_FLOW: { status: BookingStatus; dateKey: keyof BookingDetails | null }[] = [
  { status: "PENDING", dateKey: "createdAt" },
  { status: "ACCEPTED", dateKey: "reviewedAt" },
  { status: "IN_PROGRESS", dateKey: "deliveredAt" },
  { status: "RETURNED", dateKey: "returnedAt" },
  { status: "COMPLETED", dateKey: null },
];

function step(status: BookingStatus, date: string | null, state: StepState): Step {
  return { key: status, status, label: BOOKING_STATUS_LABELS[status], date, state };
}

function buildSteps(booking: BookingDetails): Step[] {
  const current = MAIN_FLOW.findIndex((entry) => entry.status === booking.status);

  if (current >= 0) {
    return MAIN_FLOW.map((entry, index) =>
      step(
        entry.status,
        entry.dateKey ? (booking[entry.dateKey] as string | null) : null,
        index < current ? "done" : index === current ? "current" : "next",
      ),
    );
  }

  // REJECTED and CANCELLED end the path where they happened instead of continuing it.
  const stopped: Step[] = [step("PENDING", booking.createdAt, "done")];
  if (booking.status === "CANCELLED" && booking.reviewedAt) {
    stopped.push(step("ACCEPTED", booking.reviewedAt, "done"));
  }
  stopped.push(
    step(
      booking.status,
      booking.status === "CANCELLED" ? booking.cancelledAt : booking.reviewedAt,
      "current",
    ),
  );
  return stopped;
}

function StepDot({ step: item }: { step: Step }) {
  if (item.state === "done") {
    return (
      <span className="relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full bg-brand text-white">
        <Check className="size-4" aria-hidden="true" />
      </span>
    );
  }

  if (item.state === "current") {
    return (
      <span
        className={cn(
          "relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full text-white ring-4 ring-brand-soft",
          BOOKING_STATUS_COLORS[item.status] ?? "bg-[#a8877e]",
        )}
      >
        <span className="size-2 rounded-full bg-white" aria-hidden="true" />
      </span>
    );
  }

  return <span className="relative z-10 size-7 shrink-0 rounded-full border-2 border-line bg-white" aria-hidden="true" />;
}

function stepLabelClass(item: Step) {
  if (item.state === "current") return "font-bold text-ink";
  if (item.state === "done") return "text-ink";
  return "text-muted";
}

/**
 * Booking status path: the lifecycle as a stepper, the current state highlighted,
 * each passed step carrying its date. Vertical on small screens, horizontal from lg.
 * The parent owns the surrounding card and the action buttons.
 */
export default function BookingStatusPath({ booking, className }: { booking: BookingDetails; className?: string }) {
  const steps = buildSteps(booking);
  // A stopped path has fewer steps, so it stays narrow instead of stretching across the card.
  const compact = steps.length < MAIN_FLOW.length;

  return (
    <div className={cn("min-w-0", className)}>
      <h2 className="mb-4 font-display text-xl font-bold">مسار الحجز</h2>

      {/* Small screens: vertical path, dot on the start side, date under the label. */}
      <ol className="flex flex-col lg:hidden">
        {steps.map((item, index) => (
          <li key={item.key} className="relative flex gap-3 pb-5 last:pb-0">
            {index < steps.length - 1 && (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute bottom-0 right-[0.8125rem] top-7 w-0.5 rounded-full",
                  item.state === "done" ? "bg-brand" : "bg-line",
                )}
              />
            )}
            <StepDot step={item} />
            <div className="flex flex-col">
              <span className={cn("text-sm", stepLabelClass(item))}>{item.label}</span>
              {item.date && <span className="text-xs text-muted">{formatDate(item.date)}</span>}
            </div>
          </li>
        ))}
      </ol>

      {/* lg and up: horizontal path, right to left. */}
      <ol className={cn("hidden lg:flex lg:items-start", compact && "lg:max-w-[24rem]")}>
        {steps.map((item, index) => (
          <li key={item.key} className="flex min-w-0 flex-1 flex-col items-center px-1 text-center">
            <div className="relative flex w-full items-center justify-center">
              {index < steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute right-1/2 top-[0.8125rem] h-0.5 w-full rounded-full",
                    item.state === "done" ? "bg-brand" : "bg-line",
                  )}
                />
              )}
              <StepDot step={item} />
            </div>
            <span className={cn("mt-2 text-sm", stepLabelClass(item))}>{item.label}</span>
            {item.date && <span className="mt-0.5 text-xs text-muted">{formatDate(item.date)}</span>}
          </li>
        ))}
      </ol>
    </div>
  );
}
