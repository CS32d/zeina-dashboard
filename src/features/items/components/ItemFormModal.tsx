import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";

import { Button, Field, ImageUpload, Input, Modal, Select, Textarea } from "@/components/ui";
import { useCreateItem, useUpdateItem, useUploadItemImage } from "@/hooks/useItems";
import type { Item } from "@/types/items.types";
import { getErrorMessage } from "@/utils/getErrorMessage";

const money = z
  .string()
  .min(1, "مطلوب")
  .refine((v) => Number.isFinite(Number(v)) && Number(v) >= 0, "قيمة غير صالحة");
const qty = z
  .string()
  .min(1, "مطلوب")
  .refine((v) => /^\d+$/.test(v), "رقم صحيح فقط");

const formSchema = z.object({
  name: z.string().trim().min(1, "الاسم مطلوب").max(100, "100 حرف كحد أقصى"),
  installationInstructions: z.string(),
  totalQuantity: qty,
  dailyPrice: money,
  replacementValue: money,
  deliveryInstallFee: money,
  maintenanceQuantity: qty,
  damagedQuantity: qty,
  isActive: z.enum(["true", "false"]),
  description: z.string(),
});
type FormValues = z.infer<typeof formSchema>;

const EMPTY: FormValues = {
  name: "",
  installationInstructions: "",
  totalQuantity: "",
  dailyPrice: "",
  replacementValue: "",
  deliveryInstallFee: "0",
  maintenanceQuantity: "0",
  damagedQuantity: "0",
  isActive: "true",
  description: "",
};

function fromItem(item: Item): FormValues {
  return {
    name: item.name,
    installationInstructions: item.installationInstructions ?? "",
    totalQuantity: String(item.totalQuantity ?? 0),
    dailyPrice: String(item.dailyPrice ?? 0),
    replacementValue: String(item.replacementValue ?? 0),
    deliveryInstallFee: String(item.deliveryInstallFee ?? 0),
    maintenanceQuantity: String(item.maintenanceQuantity ?? 0),
    damagedQuantity: String(item.damagedQuantity ?? 0),
    isActive: item.isActive === false ? "false" : "true",
    description: item.description ?? "",
  };
}

interface ItemFormModalProps {
  open: boolean;
  onClose: () => void;
  item?: Item | null;
}

/** Add a part, or edit one when `item` is passed. Mount it only while it is open so the form starts fresh. */
export default function ItemFormModal({ open, onClose, item }: ItemFormModalProps) {
  const create = useCreateItem();
  const update = useUpdateItem();
  const upload = useUploadItemImage();
  const [image, setImage] = useState<File | null>(null);
  const editing = !!item;
  const title = editing ? "تعديل قطعة" : "إضافة قطعة";
  const busy = create.isPending || update.isPending || upload.isPending;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(formSchema), defaultValues: item ? fromItem(item) : EMPTY });

  async function onSubmit(v: FormValues) {
    const payload = {
      name: v.name.trim(),
      description: v.description.trim() || undefined,
      installationInstructions: v.installationInstructions.trim() || undefined,
      dailyPrice: Number(v.dailyPrice),
      replacementValue: Number(v.replacementValue),
      deliveryInstallFee: Number(v.deliveryInstallFee),
      totalQuantity: Number(v.totalQuantity),
      maintenanceQuantity: Number(v.maintenanceQuantity),
      damagedQuantity: Number(v.damagedQuantity),
    };
    const isActive = v.isActive === "true";

    try {
      let id = item?.id;
      if (item) {
        await update.mutateAsync({ id: item.id, data: { ...payload, isActive } });
      } else {
        const created = await create.mutateAsync(payload);
        id = (created as { data?: Item }).data?.id;
        if (id && !isActive) await update.mutateAsync({ id, data: { isActive: false } });
      }

      if (image && id) {
        try {
          await upload.mutateAsync({ id, file: image });
        } catch (error) {
          toast.warning(`تم الحفظ لكن فشل رفع الصورة: ${getErrorMessage(error)}`);
          onClose();
          return;
        }
      }

      toast.success(editing ? "تم تعديل القطعة" : "تمت إضافة القطعة");
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  return (
    <Modal open={open} onClose={onClose} label={title} locked={busy}>
      <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} noValidate className="flex flex-col gap-4 lg:max-[1439px]:gap-2.5">
        <h2 className="text-center font-display text-4xl font-bold lg:max-[1439px]:text-3xl">{title}</h2>

        <Field label="اسم القطعة" htmlFor="item-name" error={errors.name?.message}>
          <Input id="item-name" placeholder="ادخل الاسم" invalid={!!errors.name} {...register("name")} />
        </Field>

        <Field label="تعليمات التركيب" htmlFor="item-install">
          <Input id="item-install" placeholder="ادخل تعليمات التركيب" {...register("installationInstructions")} />
        </Field>

        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="الكمية" htmlFor="item-qty" error={errors.totalQuantity?.message}>
            <Input
              id="item-qty"
              inputMode="numeric"
              placeholder="ادخل الكمية"
              invalid={!!errors.totalQuantity}
              {...register("totalQuantity")}
            />
          </Field>
          <Field label="سعر التأجير اليومي" htmlFor="item-price" error={errors.dailyPrice?.message}>
            <Input
              id="item-price"
              inputMode="decimal"
              placeholder="سعر التأجير"
              invalid={!!errors.dailyPrice}
              {...register("dailyPrice")}
            />
          </Field>
          <Field label="قيمة الاستبدال" htmlFor="item-replacement" error={errors.replacementValue?.message}>
            <Input
              id="item-replacement"
              inputMode="decimal"
              placeholder="قيمة الاستبدال"
              invalid={!!errors.replacementValue}
              {...register("replacementValue")}
            />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="رسوم التركيب والتأجير" htmlFor="item-fee" error={errors.deliveryInstallFee?.message}>
            <Input
              id="item-fee"
              inputMode="decimal"
              placeholder="ادخل الرسوم"
              invalid={!!errors.deliveryInstallFee}
              {...register("deliveryInstallFee")}
            />
          </Field>
          <Field label="الحالة" htmlFor="item-status">
            <Select
              id="item-status"
              options={[
                { value: "true", label: "نشط" },
                { value: "false", label: "غير نشط" },
              ]}
              {...register("isActive")}
            />
          </Field>
        </div>

        {editing && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="الكمية قيد الصيانة" htmlFor="item-maint" error={errors.maintenanceQuantity?.message}>
              <Input id="item-maint" inputMode="numeric" {...register("maintenanceQuantity")} />
            </Field>
            <Field label="الكمية التالفة" htmlFor="item-damaged" error={errors.damagedQuantity?.message}>
              <Input id="item-damaged" inputMode="numeric" {...register("damagedQuantity")} />
            </Field>
          </div>
        )}

        <Field label="الوصف" htmlFor="item-desc">
          <Textarea id="item-desc" placeholder="اكتب وصف" {...register("description")} />
        </Field>

        <ImageUpload value={image} onChange={setImage} currentUrl={item?.imageUrl} />

        <div className="mt-1 flex items-center justify-center gap-4">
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
