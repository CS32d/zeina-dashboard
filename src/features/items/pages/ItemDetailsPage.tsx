import { useState } from "react";
import { useParams } from "react-router";

import { Button, DetailStat, EmptyState, PageHeader, Spinner, StatusBadge } from "@/components/ui";
import ImageGallery from "@/components/common/ImageGallery";
import { useItem } from "@/hooks/useItems";
import { formatRiyal, toNumber } from "@/utils/format";
import { getImages } from "@/utils/images";
import ItemFormModal from "../components/ItemFormModal";

export default function ItemDetailsPage() {
  const id = Number(useParams().id);
  const { data: item, isLoading, isError, refetch } = useItem(Number.isFinite(id) ? id : 0);
  const [editOpen, setEditOpen] = useState(false);

  return (
    <div className="flex flex-col gap-10 lg:max-[1439px]:gap-6">
      <PageHeader title={`تفاصيل ${item?.name ?? "القطعة"}`} backTo="/items" />

      {isLoading ? (
        <Spinner />
      ) : isError || !item ? (
        <EmptyState
          tone="error"
          title="تعذر تحميل القطعة"
          action={<Button onClick={() => void refetch()}>إعادة المحاولة</Button>}
        />
      ) : (
        <div className="grid items-start gap-10 lg:grid-cols-[1.1fr_1fr]">
          <div className="flex flex-col gap-6 lg:order-2">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-display text-5xl font-bold lg:max-[1439px]:text-4xl">{item.name}</h2>
                <StatusBadge active={item.isActive !== false} />
              </div>
              {item.description && <p className="mt-3 text-lg">{item.description}</p>}
            </div>

            <p className="font-display text-3xl font-bold text-brand">{formatRiyal(item.dailyPrice)}</p>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <DetailStat label="سعر التأجير اليومي" value={toNumber(item.dailyPrice)} />
              <DetailStat label="قيمة الاستبدال" value={toNumber(item.replacementValue)} />
              <DetailStat label="رسوم التركيب والتوصيل" value={toNumber(item.deliveryInstallFee)} />
              <DetailStat label="الكمية" value={item.totalQuantity ?? 0} />
              <DetailStat label="الكمية قيد الصيانة" value={item.maintenanceQuantity ?? 0} />
              <DetailStat label="الكمية تالفة" value={item.damagedQuantity ?? 0} />
            </div>

            {item.installationInstructions && (
              <div className="rounded-2xl border border-line bg-white p-4">
                <h3 className="mb-1 font-display text-xl font-bold">تعليمات التركيب</h3>
                <p className="text-sm leading-7">{item.installationInstructions}</p>
              </div>
            )}

            <div>
              <Button onClick={() => setEditOpen(true)}>تعديل بيانات</Button>
            </div>
          </div>

          <div className="lg:order-1">
            <ImageGallery images={getImages(item)} alt={item.name} />
          </div>
        </div>
      )}

      {editOpen && item && <ItemFormModal open item={item} onClose={() => setEditOpen(false)} />}
    </div>
  );
}
