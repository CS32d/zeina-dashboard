import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, X } from "lucide-react";
import { toast } from "sonner";

import { Button, Field, ImageUpload, Input, Modal, Select, Textarea } from "@/components/ui";
import { useItems } from "@/hooks/useItems";
import { useCreatePackage, useUpdatePackage, useUploadPackageImage } from "@/hooks/usePackages";
import type { Package } from "@/types/packages.types";
import { getErrorMessage } from "@/utils/getErrorMessage";
import { normalizeLines } from "@/utils/packageItems";

const formSchema = z.object({
  name: z.string().trim().min(1, "الاسم مطلوب").max(100, "100 حرف كحد أقصى"),
  installationInstructions: z.string(),
  dailyPrice: z
    .string()
    .min(1, "مطلوب")
    .refine((v) => Number.isFinite(Number(v)) && Number(v) >= 0, "قيمة غير صالحة"),
  description: z.string(),
});
type FormValues = z.infer<typeof formSchema>;

interface Line {
  itemId: string;
  quantity: string;
}

interface PackageFormModalProps {
  open: boolean;
  onClose: () => void;
  pkg?: Package | null;
}

/**
 * Add a package, or edit one when `pkg` is passed. Mount it only while open.
 * The API needs at least one part per package, so the form also has a small
 * "محتويات الباقة" list that the design does not show.
 */
export default function PackageFormModal({ open, onClose, pkg }: PackageFormModalProps) {
  const create = useCreatePackage();
  const update = useUpdatePackage();
  const upload = useUploadPackageImage();
  const { data: itemsData } = useItems({ limit: 100, isActive: true });
  const editing = !!pkg;
  const title = editing ? "تعديل باقة" : "إضافة باقة";
  const busy = create.isPending || update.isPending || upload.isPending;

  const [image, setImage] = useState<File | null>(null);
  const [lines, setLines] = useState<Line[]>(() => {
    const initial = normalizeLines(pkg?.items).map((l) => ({ itemId: String(l.itemId), quantity: String(l.quantity) }));
    return initial.length ? initial : [{ itemId: "", quantity: "1" }];
  });
  const [linesError, setLinesError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: pkg?.name ?? "",
      installationInstructions: pkg?.installationInstructions ?? "",
      dailyPrice: pkg ? String(pkg.dailyPrice) : "",
      description: pkg?.description ?? "",
    },
  });

  const itemOptions = (itemsData?.data ?? []).map((i) => ({ value: String(i.id), label: i.name }));

  function setLine(index: number, patch: Partial<Line>) {
    setLines((current) => current.map((l, i) => (i === index ? { ...l, ...patch } : l)));
  }

  async function onSubmit(v: FormValues) {
    const parsed = lines
      .filter((l) => l.itemId)
      .map((l) => ({ itemId: Number(l.itemId), quantity: Number(l.quantity) }));
    if (parsed.length === 0 || parsed.some((l) => !Number.isInteger(l.quantity) || l.quantity < 1)) {
      setLinesError("اختر قطعة واحدة على الأقل بكمية صحيحة");
      return;
    }
    setLinesError("");

    const payload = {
      name: v.name.trim(),
      description: v.description.trim() || undefined,
      installationInstructions: v.installationInstructions.trim() || undefined,
      dailyPrice: Number(v.dailyPrice),
      items: parsed,
    };

    try {
      let id = pkg?.id;
      if (pkg) {
        await update.mutateAsync({ id: pkg.id, data: payload });
      } else {
        const created = await create.mutateAsync(payload);
        id = (created as { data?: Package }).data?.id;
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

      toast.success(editing ? "تم تعديل الباقة" : "تمت إضافة الباقة");
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  return (
    <Modal open={open} onClose={onClose} label={title} locked={busy}>
      <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} noValidate className="flex flex-col gap-4 lg:max-[1439px]:gap-2.5">
        <h2 className="text-center font-display text-4xl font-bold lg:max-[1439px]:text-3xl">{title}</h2>

        <Field label="اسم الباقة" htmlFor="pkg-name" error={errors.name?.message}>
          <Input id="pkg-name" placeholder="ادخل الاسم" invalid={!!errors.name} {...register("name")} />
        </Field>

        <Field label="تعليمات التركيب" htmlFor="pkg-install">
          <Input id="pkg-install" placeholder="ادخل تعليمات التركيب" {...register("installationInstructions")} />
        </Field>

        <Field label="سعر التأجير اليومي" htmlFor="pkg-price" error={errors.dailyPrice?.message}>
          <Input
            id="pkg-price"
            inputMode="decimal"
            placeholder="سعر التأجير اليومي"
            invalid={!!errors.dailyPrice}
            {...register("dailyPrice")}
          />
        </Field>

        <Field label="الوصف" htmlFor="pkg-desc">
          <Textarea id="pkg-desc" placeholder="اكتب وصف" {...register("description")} />
        </Field>

        <fieldset className="flex flex-col gap-3">
          <legend className="mb-2 font-display text-base font-bold">محتويات الباقة</legend>
          {lines.map((line, index) => (
            <div key={index} className="flex items-center gap-2">
              <div className="min-w-0 flex-1">
                <Select
                  aria-label={`القطعة ${index + 1}`}
                  value={line.itemId}
                  placeholder="اختر قطعة"
                  options={itemOptions}
                  onChange={(e) => setLine(index, { itemId: e.target.value })}
                />
              </div>
              <Input
                aria-label={`كمية القطعة ${index + 1}`}
                inputMode="numeric"
                value={line.quantity}
                onChange={(e) => setLine(index, { quantity: e.target.value })}
                className="w-20 text-center"
              />
              <button
                type="button"
                aria-label="حذف القطعة من الباقة"
                disabled={lines.length === 1}
                onClick={() => setLines((c) => c.filter((_, i) => i !== index))}
                className="rounded-lg p-2 text-muted hover:text-danger disabled:opacity-30"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => setLines((c) => [...c, { itemId: "", quantity: "1" }])}
            className="inline-flex items-center gap-1 self-start text-sm font-bold text-brand hover:underline"
          >
            <Plus className="size-4" aria-hidden="true" />
            إضافة قطعة
          </button>
          {linesError && (
            <p role="alert" className="text-xs text-danger">
              {linesError}
            </p>
          )}
        </fieldset>

        <ImageUpload value={image} onChange={setImage} currentUrl={pkg?.imageUrl} />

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
