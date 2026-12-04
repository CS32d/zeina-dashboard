import { useState } from "react";
import { toast } from "sonner";
import { Button, Field, Input, Modal } from "@/components/ui";
import { useInspectBooking } from "@/hooks/useBookings";
import type { BookingDetails } from "@/types/bookings.types";
import { formatDollar } from "@/utils/format";
import { getBookingError } from "../bookingStatus";

interface Row {
  itemId: number;
  name: string;
  booked: number;
  ok: string;
  damaged: string;
  missing: string;
  compensation: string;
  notes: string;
}

/** One row per booked item: single items plus the contents of each package, merged by itemId. */
function buildRows(booking: BookingDetails): Row[] {
  const map = new Map<number, Row>();
  const add = (itemId: number, name: string, qty: number) => {
    const row = map.get(itemId);
    if (row) row.booked += qty;
    else map.set(itemId, { itemId, name, booked: qty, ok: "", damaged: "0", missing: "0", compensation: "0", notes: "" });
  };
  booking.items.forEach((i) => add(i.itemId, i.name, i.quantity));
  booking.packages.forEach((p) => p.items.forEach((i) => add(i.itemId, i.name, i.quantity)));
  return [...map.values()].map((r) => ({ ...r, ok: String(r.booked) }));
}

const num = (v: string) => (v.trim() === "" ? 0 : Number(v));

export default function InspectModal({ booking, onClose }: { booking: BookingDetails; onClose: () => void }) {
  const inspect = useInspectBooking();
  const [rows, setRows] = useState<Row[]>(() => buildRows(booking));

  function patch(index: number, key: keyof Row, value: string) {
    setRows((r) => r.map((row, i) => (i === index ? { ...row, [key]: value } : row)));
  }

  function validate() {
    for (const r of rows) {
      const values = [r.ok, r.damaged, r.missing, r.compensation].map(num);
      if (values.some((v) => !Number.isFinite(v) || v < 0)) return `قيم غير صحيحة للقطعة ${r.name}`;
      if (values[0] + values[1] + values[2] !== r.booked)
        return `مجموع (سليم + تالف + مفقود) للقطعة ${r.name} يجب أن يساوي ${r.booked}`;
    }
    return null;
  }

  async function submit() {
    const error = validate();
    if (error) return toast.error(error);
    try {
      const res = await inspect.mutateAsync({
        id: booking.id,
        items: rows.map((r) => ({
          itemId: r.itemId,
          okQuantity: num(r.ok),
          damagedQuantity: num(r.damaged),
          missingQuantity: num(r.missing),
          compensationAmount: num(r.compensation),
          ...(r.notes.trim() ? { notes: r.notes.trim() } : {}),
        })),
      });
      const s = res.data.settlement;
      toast.success(`تم إغلاق الحجز. المسترد للعميل: ${formatDollar(s.refunded)}`);
      onClose();
    } catch (e) {
      toast.error(getBookingError(e));
    }
  }

  return (
    <Modal open onClose={onClose} label="فحص الإرجاع" locked={inspect.isPending} className="max-w-3xl">
      <div className="flex flex-col gap-5">
        <h2 className="text-center font-display text-4xl font-bold">فحص الإرجاع</h2>
        <p className="text-center text-sm">
          يُخصم التعويض وغرامة التأخير من مبلغ التأمين ويُرجع الباقي للعميل، ولا يمكن التراجع بعد التأكيد.
        </p>
        <ul className="flex flex-col gap-4">
          {rows.map((r, i) => (
            <li key={r.itemId} className="flex flex-col gap-3 rounded-2xl border border-line p-4">
              <p className="font-display text-xl font-bold">
                {r.name} <span className="text-sm font-normal">(المطلوب: {r.booked})</span>
              </p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <Field label="سليم" htmlFor={`ok-${r.itemId}`}>
                  <Input id={`ok-${r.itemId}`} type="number" min={0} value={r.ok} onChange={(e) => patch(i, "ok", e.target.value)} />
                </Field>
                <Field label="تالف" htmlFor={`dm-${r.itemId}`}>
                  <Input id={`dm-${r.itemId}`} type="number" min={0} value={r.damaged} onChange={(e) => patch(i, "damaged", e.target.value)} />
                </Field>
                <Field label="مفقود" htmlFor={`ms-${r.itemId}`}>
                  <Input id={`ms-${r.itemId}`} type="number" min={0} value={r.missing} onChange={(e) => patch(i, "missing", e.target.value)} />
                </Field>
                <Field label="التعويض ($)" htmlFor={`cp-${r.itemId}`}>
                  <Input id={`cp-${r.itemId}`} type="number" min={0} value={r.compensation} onChange={(e) => patch(i, "compensation", e.target.value)} />
                </Field>
              </div>
              <Field label="ملاحظات" htmlFor={`nt-${r.itemId}`}>
                <Input id={`nt-${r.itemId}`} value={r.notes} maxLength={300} onChange={(e) => patch(i, "notes", e.target.value)} />
              </Field>
            </li>
          ))}
        </ul>
        <div className="grid grid-cols-2 gap-4">
          <Button loading={inspect.isPending} onClick={() => void submit()}>
            تأكيد وإغلاق الحجز
          </Button>
          <Button variant="secondary" disabled={inspect.isPending} onClick={onClose}>
            إلغاء
          </Button>
        </div>
      </div>
    </Modal>
  );
}
