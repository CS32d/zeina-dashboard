import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { DragEvent } from "react";
import { CloudUpload, X } from "lucide-react";
import { cn } from "@/utils/cn";

const TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 5 * 1024 * 1024;

interface ImageUploadProps {
  value: File | null;
  onChange: (file: File | null) => void;
  /** Image already saved on the server, shown until a new file is picked. */
  currentUrl?: string | null;
}

/** Dashed drop zone: "اضغط لرفع الصورة". Accepts PNG / JPG / WEBP up to 5 MB. */
export default function ImageUpload({ value, onChange, currentUrl }: ImageUploadProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);

  const preview = useMemo(() => (value ? URL.createObjectURL(value) : null), [value]);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function pick(file: File | undefined) {
    if (!file) return;
    if (!TYPES.includes(file.type)) return setError("الصيغ المدعومة: PNG, JPG, WEBP");
    if (file.size > MAX_BYTES) return setError("الحد الأقصى للحجم 5 ميغابايت");
    setError("");
    onChange(file);
  }

  function onDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(false);
    pick(event.dataTransfer.files[0]);
  }

  const shown = preview ?? currentUrl ?? null;

  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={inputId}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          "relative flex min-h-40 lg:max-[1439px]:min-h-[12vh] cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl border-2 border-dashed border-[#b6c4dc] bg-white p-4 text-center transition-colors hover:bg-brand-soft/40 focus-within:ring-2 focus-within:ring-brand/30",
          dragging && "bg-brand-soft",
        )}
      >
        {shown ? (
          <img src={shown} alt="معاينة الصورة" className="max-h-44 lg:max-[1439px]:max-h-[10vh] rounded-xl object-contain" />
        ) : (
          <>
            <span className="flex size-14 items-center justify-center rounded-full bg-white text-brand shadow-card">
              <CloudUpload className="size-6" aria-hidden="true" />
            </span>
            <span className="font-display text-2xl font-bold">اضغط لرفع الصورة</span>
            <span className="text-xs text-taupe">يدعم (PNG, JPG) حتى 5 ميغابايت</span>
          </>
        )}
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={TYPES.join(",")}
          className="sr-only"
          onChange={(e) => {
            pick(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </label>

      {value && (
        <button
          type="button"
          onClick={() => {
            onChange(null);
            setError("");
          }}
          className="inline-flex items-center gap-1 self-start text-xs text-muted hover:text-danger"
        >
          <X className="size-3.5" aria-hidden="true" />
          إزالة الصورة المختارة
        </button>
      )}
      {error && (
        <p role="alert" className="text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
