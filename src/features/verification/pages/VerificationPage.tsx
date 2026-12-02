import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { ShieldCheck, RefreshCw, Eye, X } from "lucide-react";
import { z } from "zod";
import { ReviewActions } from "../components/ReviewActions";

const isMock =
  import.meta.env.DEV && import.meta.env.MODE === "mock";

import { useAuthStore } from "@/stores/auth.store";
import {
  verificationService,
  type VerificationStatus,
} from "@/services/verification.service";

const statuses: {
  value: VerificationStatus;
  label: string;
}[] = [
  { value: "PENDING", label: "قيد المراجعة" },
  { value: "APPROVED", label: "مقبولة" },
  { value: "REJECTED", label: "مرفوضة" },
];

const requestSchema = z.object({
  id: z.number().int().positive(),
  status: z.enum(["PENDING", "APPROVED", "REJECTED"]),
});

const requestsSchema = z.array(
  requestSchema.extend({
    userId: z.number().int().positive(),
    user: z.object({
      id: z.number().int().positive(),
      name: z.string(),
      email: z.string(),
      phone: z.string().nullable(),
    }),
    rejectReason: z.string().nullable(),
    createdAt: z.string(),
  }),
);

const mockRequestsSchema = z.array(
  requestSchema.extend({
    user: z.object({
      name: z.string(),
      email: z.string(),
      phone: z.string().nullable().optional(),
    }),
    rejectReason: z.string().nullable(),
  }),
);

function errorMessage(error: unknown) {
  if (isAxiosError(error)) {
    switch (error.response?.status) {
      case 401:
        return "انتهت الجلسة، يرجى تسجيل الدخول.";
      case 403:
        return "ليس لديك صلاحية الوصول.";
      case 404:
        return "الطلب أو الصورة غير متوفر.";
      case 429:
        return "طلبات كثيرة، حاول لاحقاً.";
    }
  }

  return "تعذر جلب البيانات أو التحقق من بنيتها.";
}

function PrivateImage({ blob }: { blob: Blob }) {
  const ref = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const element = ref.current;
    const url = URL.createObjectURL(blob);

    if (element) element.src = url;

    return () => {
      element?.removeAttribute("src");
      URL.revokeObjectURL(url);
    };
  }, [blob]);

  return (
    <img
      ref={ref}
      alt="وثيقة الهوية المرفقة"
      className="mx-auto max-h-[60vh] max-w-full rounded-lg object-contain"
    />
  );
}

function IdentityImage({
  id,
  sessionVersion,
  onClose,
  status,
  onReviewed,
}: {
  id: number;
  sessionVersion: number;
  onClose: () => void;
  status: VerificationStatus;
  onReviewed: (message: string) => void;
}) {
  const query = useQuery({
    queryKey: ["verification-image", sessionVersion, id],
    queryFn: ({ signal }) =>
      verificationService.getImage(id, signal),
    retry: false,
    gcTime: 0,
    staleTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  return (
    <section className="rounded-xl border bg-white p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-bold">
          وثيقة الطلب #{id}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق الصورة"
        >
          <X size={22} />
        </button>
      </div>

      {query.isPending ? (
        <p>جاري تحميل الصورة...</p>
      ) : query.isError ? (
        <p className="text-red-700">
          {errorMessage(query.error)}
        </p>
      ) : (
        <>
          <PrivateImage blob={query.data} />

          {status === "PENDING" && (
            <ReviewActions
              id={id}
              sessionVersion={sessionVersion}
              onReviewed={onReviewed}
            />
          )}
        </>
      )}
    </section>
  );
}

function VerificationContent({
  sessionVersion,
}: {
  sessionVersion: number;
}) {
  const [status, setStatus] =
    useState<VerificationStatus>("PENDING");

  const [selectedId, setSelectedId] =
    useState<number | null>(null);

  const [notice, setNotice] = useState("");

  const query = useQuery({
    queryKey: ["verification", sessionVersion, status],
    queryFn: async ({ signal }) => {
      const response =
        await verificationService.list(status, signal);

      if (!response.success) {
        throw new Error("Invalid response");
      }

      const records = isMock
        ? mockRequestsSchema.parse(response.data)
        : requestsSchema.parse(response.data);

      if (records.some((record) => record.status !== status)) {
        throw new Error("Unexpected verification status");
      }

      return {
        records,
        meta: response.meta,
      };
    },
    retry: false,
    gcTime: 0,
    staleTime: 0,
  });

  const records = query.data?.records ?? [];

  return (
    <div
      dir="rtl"
      className="min-h-full bg-stone-50 p-4 text-stone-800 md:p-8"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-6">

        {import.meta.env.MODE === "mock" && (
          <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm font-semibold text-blue-800">
            الوضع التجريبي - بيانات وهمية للاختبار فقط
          </div>
        )}



        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold text-[#702D43]">
              <ShieldCheck size={28} />
              طلبات توثيق الهوية
            </h1>
            <p className="mt-2 text-sm text-stone-500">
              مراجعة وثائق العملاء وإدارة طلبات التوثيق.
            </p>
          </div>

          <button
            type="button"
            disabled={query.isFetching}
            onClick={() => void query.refetch()}
            className="flex items-center gap-2 rounded-lg border bg-white px-4 py-2 disabled:opacity-50"
          >
            <RefreshCw
              size={18}
              className={query.isFetching ? "animate-spin" : ""}
            />
            تحديث
          </button>
        </header>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {statuses.map((item) => (
            <button
              key={item.value}
              type="button"
              aria-pressed={status === item.value}
              onClick={() => {
                setStatus(item.value);
                setSelectedId(null);
              }}
              className={
                "rounded-xl border p-4 font-semibold transition-colors " +
                (status === item.value
                  ? "border-[#702D43] bg-[#702D43] text-white"
                  : "bg-white hover:bg-stone-100")
              }
            >
              {item.label}
            </button>
          ))}
        </div>

        {notice && (
          <p role="status" className="rounded-lg border border-green-200 bg-green-50 p-4 text-green-800">
            {notice}
          </p>
        )}

        <section className="overflow-hidden rounded-xl border bg-white">
          {query.isPending ? (
            <p className="p-8 text-center">
              جاري تحميل الطلبات...
            </p>
          ) : query.isError ? (
            <p role="alert" className="p-8 text-center text-red-700">
              {errorMessage(query.error)}
            </p>
          ) : records.length === 0 ? (
            <p className="p-12 text-center text-stone-500">
              لا توجد طلبات بهذه الحالة.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-right text-sm">
                <thead className="bg-stone-100">
                  <tr>
                    <th className="p-4">رقم الطلب</th>
                    <th className="p-4">العميل</th>
                    <th className="p-4">الحالة</th>
                    <th className="p-4">الوثيقة</th>
                  </tr>
                </thead>

                <tbody>
                  {records.map((record) => (
                    <tr key={record.id} className="border-t">
                      <td className="p-4">#{record.id}</td>

                      {(
                        <td className="p-4">
                          <p className="font-semibold">
                            {record.user?.name}
                          </p>
                          <p dir="ltr" className="text-xs text-stone-500 text-right">
                            {record.user?.email}
                          </p>
                          {record.user?.phone && (
                            <p dir="ltr" className="text-xs text-stone-500 text-right">
                              {record.user.phone}
                            </p>
                          )}

                          {record.rejectReason && (
                            <p className="mt-2 text-xs text-red-700">
                              {record.rejectReason}
                            </p>
                          )}
                        </td>
                      )}

                      <td className="p-4">
                        {statuses.find(
                          (item) => item.value === record.status
                        )?.label}
                      </td>

                      <td className="p-4">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedId(record.id)
                          }
                          className="inline-flex items-center gap-2 text-[#702D43] hover:underline"
                        >
                          <Eye size={18} />
                          عرض الوثيقة
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <p className="border-t p-4 text-xs text-stone-500">
                عدد الطلبات المعروضة: {records.length}
                {query.data?.meta
                  ? ` من ${query.data.meta.total}`
                  : ""}
              </p>
            </div>
          )}
        </section>

        {!query.isError &&
          selectedId !== null &&
          records.some((record) => record.id === selectedId) && (
            <IdentityImage
              key={selectedId}
              id={selectedId}
              status={status}
              onReviewed={(message) => {
                setNotice(message);
                setSelectedId((current) =>
                  current === selectedId ? null : current
                );
              }}
              sessionVersion={sessionVersion}
              onClose={() => setSelectedId(null)}
            />
          )}

        <p className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          وثائق الهوية بيانات خاصة. يمنع مشاركتها أو استخدامها
          خارج عملية التوثيق.{" "}
          {isMock
            ? "القرارات الحالية تجريبية فقط."
            : "تأكد من صحة الوثيقة قبل اتخاذ القرار النهائي."}
        </p>
      </div>
    </div>
  );
}

export default function VerificationPage() {
  const sessionVersion = useAuthStore(
    (state) => state.sessionVersion,
  );

  return (
    <VerificationContent
      key={sessionVersion}
      sessionVersion={sessionVersion}
    />
  );
}
