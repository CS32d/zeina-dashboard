import { useState } from "react";
import { ImageOff } from "lucide-react";
import { cn } from "@/utils/cn";

interface ImageGalleryProps {
  images: string[];
  alt: string;
}

/** Large rounded picture with round thumbnails below (details pages). */
export default function ImageGallery({ images, alt }: ImageGalleryProps) {
  const [selected, setSelected] = useState(0);
  const main = images[Math.min(selected, images.length - 1)];

  if (!main) {
    return (
      <div className="flex aspect-square w-full items-center justify-center rounded-3xl border border-line bg-white text-taupe">
        <ImageOff className="size-12" aria-hidden="true" />
        <span className="sr-only">لا توجد صورة</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 lg:max-[1439px]:gap-3">
      <img src={main} alt={alt} className="aspect-[1.03] w-full rounded-2xl object-cover shadow-card lg:max-[1439px]:max-h-[48vh]" />
      {images.length > 1 && (
        <div className="grid grid-cols-3 gap-4 px-2 lg:max-[1439px]:mx-auto lg:max-[1439px]:w-3/4">
          {images.slice(0, 3).map((src, index) => (
            <button
              key={`${src}-${index}`}
              type="button"
              aria-label={`صورة ${index + 1}`}
              aria-pressed={index === selected}
              onClick={() => setSelected(index)}
              className={cn(
                "aspect-square overflow-hidden rounded-full border-2 border-transparent",
                index === selected && "border-brand",
              )}
            >
              <img src={src} alt="" className="size-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
