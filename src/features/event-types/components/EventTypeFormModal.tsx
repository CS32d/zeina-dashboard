import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { Button, Field, Input, Modal } from "@/components/ui";
import { createEventTypeSchema } from "@/schemas/event-types.schema";
import type { CreateEventTypeInput } from "@/schemas/event-types.schema";
import { useCreateEventType, useUpdateEventType } from "@/hooks/useEventTypes";
import type { EventType } from "@/types/event-types.types";
import { getErrorMessage } from "@/utils/getErrorMessage";

interface EventTypeFormModalProps {
  open: boolean;
  onClose: () => void;
  /** When set the modal edits this occasion instead of adding one. */
  eventType?: EventType | null;
}

/** Mount it only while it is open so the form starts fresh. */
export default function EventTypeFormModal({ open, onClose, eventType }: EventTypeFormModalProps) {
  const create = useCreateEventType();
  const update = useUpdateEventType();
  const editing = !!eventType;
  const title = editing ? "تعديل مناسبة" : "إضافة مناسبة";
  const busy = create.isPending || update.isPending;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateEventTypeInput>({
    resolver: zodResolver(createEventTypeSchema),
    defaultValues: { name: eventType?.name ?? "" },
  });

  async function onSubmit(values: CreateEventTypeInput) {
    try {
      if (eventType) {
        await update.mutateAsync({ id: eventType.id, data: { name: values.name.trim() } });
        toast.success("تم تعديل المناسبة");
      } else {
        await create.mutateAsync({ name: values.name.trim() });
        toast.success("تمت إضافة المناسبة");
      }
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  return (
    <Modal open={open} onClose={onClose} label={title} locked={busy}>
      <form onSubmit={(event) => void handleSubmit(onSubmit)(event)} noValidate className="flex flex-col gap-5">
        <h2 className="text-center font-display text-4xl font-bold lg:max-[1439px]:text-3xl">{title}</h2>

        <Field label="اسم المناسبة" htmlFor="event-type-name" error={errors.name?.message}>
          <Input
            id="event-type-name"
            placeholder="ادخل الاسم"
            autoFocus
            invalid={!!errors.name}
            {...register("name")}
          />
        </Field>

        <div className="mt-2 flex items-center justify-center gap-4">
          <Button type="submit" loading={busy} className="min-w-36">
            {editing ? "حفظ" : "إضافة"}
          </Button>
          <Button variant="secondary" disabled={busy} onClick={onClose} className="min-w-36">
            إلغاء
          </Button>
        </div>
      </form>
    </Modal>
  );
}
