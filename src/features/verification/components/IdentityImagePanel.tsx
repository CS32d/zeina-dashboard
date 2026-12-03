import { useEffect, useRef } from "react";
import { isAxiosError } from "axios";
import { Spinner } from "@/components/ui";
import { useVerificationImage } from "@/hooks/useVerifications";
import type { VerificationImageSide } from "@/services/verification.service";

function errorText(error: unknown) {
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
  return "تعذر جلب الصورة.";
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

  return <img ref={ref} alt="وثيقة الهوية المرفقة"  className="max-h-48 w-full rounded-xl object-contain" />;
}

/** Dashed frame that loads the private ID image through the authorized API call. */
const SIDE_LABELS: Record<VerificationImageSide, string> = {
  front: "الوجه الأمامي للهوية",
  back: "الوجه الخلفي للهوية",
};

export default function IdentityImagePanel({
  id,
  side,
  sessionVersion,
}: {
  id: number;
  side: VerificationImageSide;
  sessionVersion: number;
}) {
  const query = useVerificationImage(id, side, sessionVersion);

  return (
    <div aria-label={SIDE_LABELS[side]} className="flex min-h-32 items-center justify-center rounded-2xl border border-dashed border-[#b9c3d3] bg-cream p-3">
      {query.isPending ? (
        <Spinner />
      ) : query.isError ? (
        <p role="alert" className="text-sm text-danger">
          {errorText(query.error)}
        </p>
      ) : (
        <PrivateImage blob={query.data} />
      )}
    </div>
  );
}
