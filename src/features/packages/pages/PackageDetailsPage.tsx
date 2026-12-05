import { useMemo, useState } from "react";
import { useParams } from "react-router";
import { toast } from "sonner";

import { Button, EmptyState, PageHeader, Select, Spinner, StatusBadge } from "@/components/ui";
import ImageGallery from "@/components/common/ImageGallery";
import { useItems } from "@/hooks/useItems";
import { usePackage, useUpdatePackage } from "@/hooks/usePackages";
import { formatRiyal } from "@/utils/format";
import { getErrorMessage } from "@/utils/getErrorMessage";
import { getImages } from "@/utils/images";
import { normalizeLines, packageItemName } from "@/utils/packageItems";
import PackageContentRow from "../components/PackageContentRow";
import PackageFormModal from "../components/PackageFormModal";
import type { Item } from "@/types/items.types";

interface Line {
  itemId: number;
  quantity: number;
}

export default function PackageDetailsPage() {
  const id = Number(useParams().id);
  const { data: pkg, isLoading, isError, refetch } = usePackage(Number.isFinite(id) ? id : 0);
  const { data: itemsData } = useItems({ limit: 100 });
  const update = useUpdatePackage();

  const [editOpen, setEditOpen] = useState(false);
  const [draft, setDraft] = useState<Line[] | null>(null);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [toAdd, setToAdd] = useState("");

  const itemsById = useMemo(() => new Map<number, Item>((itemsData?.data ?? []).map((i) => [i.id, i])), [itemsData]);
  const options = (itemsData?.data ?? []).map((i) => ({ value: String(i.id), label: i.name }));

  const saved = useMemo(() => normalizeLines(pkg?.items), [pkg]);
  const lines = draft ?? saved;
  const dirty = draft !== null;
  const active = pkg?.isActive !== false;

  function change(next: Line[]) {
    setDraft(next);
  }

  async function saveLines() {
    if (!draft || !pkg) return;
    if (draft.length === 0) return toast.error("يجب أن تحتوي الباقة على قطعة واحدة على الأقل");
    try {
      await update.mutateAsync({ id: pkg.id, data: { items: draft } });
      setDraft(null);
      setEditingIndex(null);
      toast.success("تم حفظ محتويات الباقة");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  async function setActive(isActive: boolean) {
    if (!pkg) return;
    try {
      await update.mutateAsync({ id: pkg.id, data: { isActive } });
      toast.success(isActive ? "تم تفعيل الباقة" : "تم تعطيل الباقة");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  return (
    <div className="flex flex-col gap-10 lg:max-[1439px]:gap-6">
      <PageHeader title={`تفاصيل ${pkg?.name ?? "الباقة"}`} backTo="/packages" />

      {isLoading ? (
        <Spinner />
      ) : isError || !pkg ? (
        <EmptyState
          tone="error"
          title="تعذر تحميل الباقة"
          action={<Button onClick={() => void refetch()}>إعادة المحاولة</Button>}
        />
      ) : (
        <>
          <div className="grid items-start gap-10 lg:grid-cols-[1.05fr_1fr]">
            <div className="lg:order-1">
              <ImageGallery images={getImages(pkg)} alt={pkg.name} />
            </div>

            <div className="flex flex-col gap-5 lg:order-2">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-display text-5xl font-bold lg:max-[1439px]:text-4xl">{pkg.name}</h2>
                <StatusBadge active={active} />
              </div>
              {pkg.description && <p className="text-lg">{pkg.description}</p>}
              <p className="font-display text-3xl font-bold text-brand">{formatRiyal(pkg.dailyPrice)}</p>

              <section className="min-h-56 lg:max-[1439px]:min-h-[14vh] rounded-2xl border border-ink bg-white p-4">
                <h3 className="font-display text-2xl">تعليمات التركيب :</h3>
                <p className="mt-2 whitespace-pre-line text-sm leading-7">
                  {pkg.installationInstructions || "لا توجد تعليمات."}
                </p>
              </section>
            </div>
          </div>

          <section aria-labelledby="pkg-contents" className="flex flex-col gap-4">
            <h2 id="pkg-contents" className="font-display text-4xl font-bold">
              محتويات الباقة
            </h2>

            {lines.length === 0 ? (
              <EmptyState title="لا توجد قطع في الباقة" />
            ) : (
              <ul className="flex flex-col gap-4">
                {lines.map((line, index) => (
                  <PackageContentRow
                    key={`${line.itemId}-${index}`}
                    name={packageItemName(
                      (pkg.items ?? []).find((p) => Number(p.itemId) === line.itemId) ?? { ...line },
                      itemsById,
                    )}
                    itemId={line.itemId}
                    quantity={line.quantity}
                    options={options}
                    editing={editingIndex === index}
                    onQuantity={(q) => change(lines.map((l, i) => (i === index ? { ...l, quantity: q } : l)))}
                    onToggleEdit={() => setEditingIndex(editingIndex === index ? null : index)}
                    onChangeItem={(itemId) => change(lines.map((l, i) => (i === index ? { ...l, itemId } : l)))}
                    onRemove={() => {
                      setEditingIndex(null);
                      change(lines.filter((_, i) => i !== index));
                    }}
                  />
                ))}
              </ul>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <div className="w-[min(16rem,100%)]">
                <Select
                  aria-label="قطعة جديدة"
                  value={toAdd}
                  placeholder="أضف قطعة للباقة"
                  options={options.filter((o) => !lines.some((l) => String(l.itemId) === o.value))}
                  onChange={(e) => setToAdd(e.target.value)}
                />
              </div>
              <Button
                variant="secondary"
                disabled={!toAdd}
                onClick={() => {
                  change([...lines, { itemId: Number(toAdd), quantity: 1 }]);
                  setToAdd("");
                }}
              >
                إضافة
              </Button>

              {dirty && (
                <div className="ms-auto flex items-center gap-3">
                  <Button loading={update.isPending} onClick={() => void saveLines()}>
                    حفظ التغييرات
                  </Button>
                  <Button
                    variant="secondary"
                    disabled={update.isPending}
                    onClick={() => {
                      setDraft(null);
                      setEditingIndex(null);
                    }}
                  >
                    تراجع
                  </Button>
                </div>
              )}
            </div>
          </section>

          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={() => setEditOpen(true)}>تعديل بيانات</Button>
            <Button variant="secondary" disabled={active || update.isPending} onClick={() => void setActive(true)}>
              تفعيل باقة
            </Button>
            <Button variant="secondary" disabled={!active || update.isPending} onClick={() => void setActive(false)}>
              تعطيل باقة
            </Button>
          </div>
        </>
      )}

      {editOpen && pkg && <PackageFormModal open pkg={pkg} onClose={() => setEditOpen(false)} />}
    </div>
  );
}
