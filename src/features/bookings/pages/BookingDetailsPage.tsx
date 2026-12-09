import { useState } from "react";
import { useParams } from "react-router";
import { toast } from "sonner";

import { Button, Card, ConfirmDialog, DetailStat, EmptyState, Field, Modal, PageHeader, Spinner, Textarea } from "@/components/ui";
import {
  useAcceptBooking,
  useBooking,
  useDeliverBooking,
  useRejectBooking,
  useReturnBooking,
} from "@/hooks/useBookings";
import { formatDate, formatDollar, toNumber } from "@/utils/format";
import partyPopper from "@/assets/dashboard/party-popper.webp";
import sadBalloon from "@/assets/dashboard/sad-balloon.webp";
import BookingStatusPath from "../components/BookingStatusPath";
import InspectModal from "../components/InspectModal";
import { FULFILLMENT_LABELS, getBookingError } from "../bookingStatus";

type Dialog = "accept" | "reject" | "deliver" | "return" | "inspect" | null;

export default function BookingDetailsPage() {
  const id = Number(useParams().id);
  const { data: b, isLoading, isError, refetch } = useBooking(Number.isFinite(id) ? id : 0);
  const accept = useAcceptBooking();
  const reject = useRejectBooking();
  const deliver = useDeliverBooking();
  const markReturned = useReturnBooking();

  const [dialog, setDialog] = useState<Dialog>(null);
  const [reason, setReason] = useState("");
  const busy = accept.isPending || reject.isPending || deliver.isPending || markReturned.isPending;

  async function run(action: () => Promise<string>) {
    try {
      toast.success(await action());
      setDialog(null);
      setReason("");
    } catch (error) {
      toast.error(getBookingError(error));
    }
  }

  const p = b?.pricing;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title={`تفاصيل الحجز #${Number.isFinite(id) ? id : ""}`} backTo="/bookings" />

      {isLoading ? (
        <Spinner />
      ) : isError || !b || !p ? (
        <EmptyState tone="error" title="تعذر تحميل الحجز" action={<Button onClick={() => void refetch()}>إعادة المحاولة</Button>} />
      ) : (
        <>
          {/* Status path and the action for the current state, both at the top of the page. */}
          <div className="flex flex-col gap-5 rounded-3xl bg-white p-5 shadow-soft lg:flex-row lg:items-center lg:justify-between lg:gap-10 lg:p-6">
            <BookingStatusPath booking={b} className="flex-1" />
            {["PENDING", "ACCEPTED", "IN_PROGRESS", "RETURNED"].includes(b.status) && (
              <div className="flex flex-col gap-3 sm:flex-row lg:shrink-0">
                {b.status === "PENDING" && (
                  <>
                    <Button className="w-full sm:w-auto" onClick={() => setDialog("accept")}>
                      قبول الحجز
                    </Button>
                    <Button className="w-full sm:w-auto" variant="danger" onClick={() => setDialog("reject")}>
                      رفض الحجز
                    </Button>
                  </>
                )}
                {b.status === "ACCEPTED" && (
                  <Button className="w-full sm:w-auto" onClick={() => setDialog("deliver")}>
                    تسليم للعميل
                  </Button>
                )}
                {b.status === "IN_PROGRESS" && (
                  <Button className="w-full sm:w-auto" onClick={() => setDialog("return")}>
                    تسجيل الإرجاع
                  </Button>
                )}
                {b.status === "RETURNED" && (
                  <Button className="w-full sm:w-auto" onClick={() => setDialog("inspect")}>
                    فحص وإغلاق الحجز
                  </Button>
                )}
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-4">
            <DetailStat label="العميل" value={b.customer.name} />
            <DetailStat label="نوع المناسبة" value={b.eventType.name} />
            <DetailStat label="من" value={formatDate(b.startDate)} />
            <DetailStat label="إلى" value={formatDate(b.endDate)} />
            <DetailStat label="الاستلام" value={FULFILLMENT_LABELS[b.fulfillment] ?? b.fulfillment} />
          </div>

          <Card title="العنوان">
            <p>{b.address || "-"}</p>
            {b.rejectReason && <p className="mt-3 text-danger">سبب الرفض: {b.rejectReason}</p>}
          </Card>

          <Card title="المنتجات والباقات">
            {b.items.length === 0 && b.packages.length === 0 ? (
              <p>لا توجد عناصر.</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {b.items.map((i) => (
                  <li key={`i-${i.itemId}`} className="flex justify-between gap-4 border-b border-line pb-2">
                    <span>
                      {i.quantity} × {i.name}
                    </span>
                    <span>{formatDollar(i.dailyPrice)} / يوم</span>
                  </li>
                ))}
                {b.packages.map((pk) => (
                  <li key={`p-${pk.packageId}`} className="flex flex-col gap-1 border-b border-line pb-2">
                    <div className="flex justify-between gap-4">
                      <span className="font-bold">{pk.name}</span>
                      <span>{formatDollar(pk.dailyPrice)} / يوم</span>
                    </div>
                    <span className="text-sm text-muted">
                      {pk.items.map((i) => `${i.quantity} × ${i.name}`).join("، ")}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title="التسعير">
            <dl className="grid gap-2 sm:grid-cols-2">
              <Row label="إيجار" value={formatDollar(p.rentalTotal)} />
              <Row label="رسوم الخدمة" value={formatDollar(p.serviceTotal)} />
              <Row label={`التأمين (${toNumber(p.insurancePercent)}%)`} value={formatDollar(p.insuranceAmount)} />
              <Row label="المبلغ المحجوز" value={formatDollar(p.heldTotal)} />
              {toNumber(p.cancellationFee) > 0 && <Row label="رسوم الإلغاء" value={formatDollar(p.cancellationFee)} />}
              {toNumber(p.lateFee) > 0 && <Row label={`غرامة التأخير (${p.lateDays} يوم)`} value={formatDollar(p.lateFee)} />}
            </dl>
          </Card>

          {b.inspections.length > 0 && (
            <Card title="نتيجة الفحص">
              <ul className="flex flex-col gap-3">
                {b.inspections.map((i) => (
                  <li key={i.itemId} className="border-b border-line pb-2">
                    <p className="font-bold">{i.name}</p>
                    <p className="text-sm">
                      سليم {i.okQuantity} | تالف {i.damagedQuantity} | مفقود {i.missingQuantity} | تعويض {formatDollar(i.compensationAmount)}
                    </p>
                    {i.notes && <p className="text-sm text-muted">{i.notes}</p>}
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <ConfirmDialog
            open={dialog === "accept"}
            title="هل تريد قبول الحجز؟"
            confirmLabel="قبول"
            tone="default"
            image={partyPopper}
            loading={accept.isPending}
            onConfirm={() => void run(async () => { await accept.mutateAsync(b.id); return "تم قبول الحجز"; })}
            onClose={() => setDialog(null)}
          />
          <ConfirmDialog
            open={dialog === "deliver"}
            title="تسليم الحجز؟ سيتم خصم الإيجار ورسوم الخدمة من محفظة العميل"
            confirmLabel="تأكيد التسليم"
            tone="default"
            image={partyPopper}
            loading={deliver.isPending}
            onConfirm={() =>
              void run(async () => {
                const r = await deliver.mutateAsync(b.id);
                return `تم التسليم. المخصوم: ${formatDollar(r.data.charged)}`;
              })
            }
            onClose={() => setDialog(null)}
          />
          <ConfirmDialog
            open={dialog === "return"}
            title="تسجيل إرجاع الحجز؟ سيتم احتساب غرامة التأخير إن وُجدت"
            confirmLabel="تأكيد الإرجاع"
            tone="default"
            image={partyPopper}
            loading={markReturned.isPending}
            onConfirm={() =>
              void run(async () => {
                const r = await markReturned.mutateAsync(b.id);
                return r.data.lateDays > 0
                  ? `تم الإرجاع. تأخير ${r.data.lateDays} يوم، الغرامة ${formatDollar(r.data.lateFee)}`
                  : "تم تسجيل الإرجاع";
              })
            }
            onClose={() => setDialog(null)}
          />

          {dialog === "reject" && (
            <Modal open onClose={() => setDialog(null)} label="رفض الحجز" locked={reject.isPending}>
              <div className="flex flex-col gap-5">
                <h2 className="text-center font-display text-4xl font-bold">رفض الحجز</h2>
                <img src={sadBalloon} alt="" className="mx-auto h-24" />
                <Field label="سبب الرفض (يظهر للعميل)" htmlFor="booking-reject-reason">
                  <Textarea
                    id="booking-reject-reason"
                    value={reason}
                    maxLength={500}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="ادخل سبب الرفض"
                  />
                </Field>
                <p className="text-center text-sm">سيتم إرجاع المبلغ المحجوز كاملاً للعميل.</p>
                <div className="grid grid-cols-2 gap-4">
                  <Button
                    variant="danger"
                    loading={reject.isPending}
                    onClick={() =>
                      void run(async () => {
                        const r = await reject.mutateAsync({ id: b.id, reason: reason.trim() || undefined });
                        return `تم رفض الحجز. المسترد: ${formatDollar(r.data.refunded)}`;
                      })
                    }
                  >
                    تأكيد الرفض
                  </Button>
                  <Button variant="secondary" disabled={busy} onClick={() => setDialog(null)}>
                    إلغاء
                  </Button>
                </div>
              </div>
            </Modal>
          )}

          {dialog === "inspect" && <InspectModal booking={b} onClose={() => setDialog(null)} />}
        </>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-line py-1">
      <dt>{label}</dt>
      <dd className="font-bold">{value}</dd>
    </div>
  );
}
